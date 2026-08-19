import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { EventsService } from '../common/events.service';
import { RequestProposalDto } from './dto/companies.dto';
import { RoleName } from '@prisma/client';

@Injectable()
export class CompaniesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
  ) {}

  /** Solicitação de Proposta™ — CTA comercial de conversão terminal do fluxo B2B. */
  async requestProposal(dto: RequestProposalDto) {
    const company = await this.prisma.company.create({
      data: { name: dto.companyName, segment: dto.segment },
    });

    await this.events.publish({
      eventName: 'lead_captured',
      entityId: company.id,
      entityType: 'company',
      metadata: {
        contactName: dto.contactName,
        contactEmail: dto.contactEmail,
        contactPhone: dto.contactPhone,
        mainChallenge: dto.mainChallenge,
        message: dto.message,
      },
    });

    return {
      companyId: company.id,
      message: 'Solicitação enviada. Um especialista entrará em contato em até 24h úteis.',
    };
  }

  /** Painel Corporativo™ — visão consolidada da própria empresa (isolamento por tenant). */
  async getCompanyDashboard(userId: string, requesterRoles: string[]) {
    const membership = await this.prisma.companyUser.findFirst({
      where: { userId, status: 'ACTIVE' },
      include: { company: true },
    });

    if (!membership && !requesterRoles.includes(RoleName.ADMINISTRADOR)) {
      throw new ForbiddenException('Você não está vinculado a nenhuma empresa.');
    }
    if (!membership) throw new NotFoundException('Empresa não encontrada.');

    const [totalColaboradores, enrollments] = await Promise.all([
      this.prisma.companyUser.count({ where: { companyId: membership.companyId, status: 'ACTIVE' } }),
      this.prisma.enrollment.findMany({
        where: { companyId: membership.companyId },
        include: { course: true, user: { include: { profile: true } } },
      }),
    ]);

    const avgProgress =
      enrollments.length > 0
        ? enrollments.reduce((sum, e) => sum + Number(e.progressPercentage), 0) / enrollments.length
        : 0;

    return {
      company: { id: membership.company.id, name: membership.company.name },
      totalColaboradores,
      engajamentoMedio: Math.round(avgProgress),
      certificacoesEmitidas: enrollments.filter((e) => e.status === 'COMPLETED').length,
      colaboradores: enrollments.map((e) => ({
        nome: e.user.profile?.fullName ?? e.user.email,
        curso: e.course.title,
        progresso: Number(e.progressPercentage),
      })),
    };
  }

  /** Matrícula em massa corporativa — Gestor Corporativo atribui trilha a colaboradores. */
  async bulkEnroll(companyId: string, courseId: string, userEmails: string[]) {
    const users = await this.prisma.user.findMany({ where: { email: { in: userEmails } } });

    const enrollments = await this.prisma.$transaction(
      users.map((u) =>
        this.prisma.enrollment.upsert({
          where: { userId_courseId: { userId: u.id, courseId } },
          update: { companyId },
          create: { userId: u.id, courseId, companyId, status: 'ACTIVE' },
        }),
      ),
    );

    await this.events.publish({
      eventName: 'enrollment_created',
      entityId: companyId,
      entityType: 'company_bulk_enrollment',
      metadata: { courseId, count: enrollments.length },
    });

    return { enrolledCount: enrollments.length };
  }
}
