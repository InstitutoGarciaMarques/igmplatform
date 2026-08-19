import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { SubmitAssessmentDto } from './dto/submit-assessment.dto';
import { AssessmentType } from '@prisma/client';

// Mapeia o domínio de menor pontuação a uma recomendação de Programa™/Protocolo™.
// Em produção isto evolui para um motor de regras mais rico (Documento 09 §06 do Master Blueprint).
const DOMAIN_RECOMMENDATION_MAP: Record<string, string> = {
  autoimagem: 'efeito-espelho',
  autoconfianca: 'efeito-espelho',
  clareza_mental: 'quem-pensa-faz-acontecer',
  produtividade: 'quem-pensa-faz-acontecer',
  regulacao_emocional: 'protocolo-alivio-ansiedade',
  relacionamentos: 'protocolo-comunicacao-consciente',
};

const ANONYMOUS_REAPPLICATION_WINDOW_DAYS = 30;

@Injectable()
export class AssessmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getQuestionnaire() {
    const domains = await this.prisma.assessmentDomain.findMany({
      include: { questions: { orderBy: { orderIndex: 'asc' } } },
    });
    return domains;
  }

  async submit(dto: SubmitAssessmentDto, userId: string | null) {
    if (!userId && !dto.email) {
      throw new BadRequestException('E-mail obrigatório para avaliação anônima.');
    }

    if (!userId && dto.email) {
      await this.enforceAnonymousRateLimit(dto.email);
    }

    if (dto.responses.length === 0) {
      throw new BadRequestException('Envie ao menos uma resposta.');
    }

    const submission = await this.prisma.assessmentSubmission.create({
      data: {
        userId: userId ?? undefined,
        anonymousEmail: userId ? undefined : dto.email,
        companyId: dto.companyId,
        type: dto.companyId ? AssessmentType.SOH_ORGANIZACIONAL : AssessmentType.SOH_INDIVIDUAL,
        responses: {
          create: dto.responses.map((r) => ({
            questionId: r.questionId,
            scoreValue: r.scoreValue,
          })),
        },
      },
    });

    const result = await this.calculateResult(submission.id);
    return { submissionId: submission.id, status: 'completed', resultId: result.id };
  }

  async getResult(submissionId: string, requesterId: string | null) {
    const submission = await this.prisma.assessmentSubmission.findUnique({
      where: { id: submissionId },
      include: {
        result: {
          include: {
            domainResults: { include: { domain: true } },
          },
        },
      },
    });

    if (!submission) throw new NotFoundException('Avaliação não encontrada.');

    // Regra de autorização: só o próprio dono (ou anônimo sem dono) pode ver o resultado.
    if (submission.userId && submission.userId !== requesterId) {
      throw new ForbiddenException('Você não tem permissão para ver este resultado.');
    }

    if (!submission.result) throw new NotFoundException('Resultado ainda não processado.');

    return {
      submissionId: submission.id,
      overallScore: submission.result.overallScore,
      recommendation: submission.result.recommendation,
      domains: submission.result.domainResults.map((dr) => ({
        domain: dr.domain.label,
        key: dr.domain.key,
        score: dr.score,
      })),
    };
  }

  async getHistory(userId: string) {
    const submissions = await this.prisma.assessmentSubmission.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { result: true },
    });
    return submissions;
  }

  // ------------------------------------------------------------------

  private async calculateResult(submissionId: string) {
    const responses = await this.prisma.assessmentResponse.findMany({
      where: { submissionId },
      include: { question: { include: { domain: true } } },
    });

    const byDomain = new Map<string, { total: number; count: number; label: string; key: string; id: string }>();
    for (const r of responses) {
      const d = r.question.domain;
      const entry = byDomain.get(d.id) ?? { total: 0, count: 0, label: d.label, key: d.key, id: d.id };
      entry.total += r.scoreValue;
      entry.count += 1;
      byDomain.set(d.id, entry);
    }

    const domainScores = Array.from(byDomain.values()).map((d) => ({
      domainId: d.id,
      key: d.key,
      score: (d.total / (d.count * 4)) * 100, // normaliza para 0-100
    }));

    const overallScore =
      domainScores.reduce((sum, d) => sum + d.score, 0) / (domainScores.length || 1);

    const lowestDomain = domainScores.sort((a, b) => a.score - b.score)[0];
    const recommendation = lowestDomain
      ? DOMAIN_RECOMMENDATION_MAP[lowestDomain.key] ?? 'quem-pensa-faz-acontecer'
      : 'quem-pensa-faz-acontecer';

    return this.prisma.assessmentResult.create({
      data: {
        submissionId,
        overallScore,
        recommendation,
        domainResults: {
          create: domainScores.map((d) => ({ domainId: d.domainId, score: d.score })),
        },
      },
    });
  }

  private async enforceAnonymousRateLimit(email: string) {
    const windowStart = new Date(
      Date.now() - ANONYMOUS_REAPPLICATION_WINDOW_DAYS * 24 * 60 * 60 * 1000,
    );
    const recent = await this.prisma.assessmentSubmission.findFirst({
      where: { anonymousEmail: email, createdAt: { gte: windowStart } },
    });
    if (recent) {
      throw new BadRequestException(
        `Este e-mail já realizou o assessment recentemente. Nova aplicação disponível em até ${ANONYMOUS_REAPPLICATION_WINDOW_DAYS} dias, ou crie uma conta para reavaliar quando quiser.`,
      );
    }
  }
}
