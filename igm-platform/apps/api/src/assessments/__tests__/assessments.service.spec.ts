import { Test } from '@nestjs/testing';
import { AssessmentsService } from '../assessments.service';
import { PrismaService } from '../../prisma.service';

describe('AssessmentsService', () => {
  let service: AssessmentsService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      assessmentDomain: { findMany: jest.fn() },
      assessmentSubmission: { create: jest.fn(), findFirst: jest.fn(), findUnique: jest.fn(), findMany: jest.fn() },
      assessmentResponse: { findMany: jest.fn() },
      assessmentResult: { create: jest.fn() },
    };

    const moduleRef = await Test.createTestingModule({
      providers: [AssessmentsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = moduleRef.get(AssessmentsService);
  });

  it('rejeita submissão anônima sem e-mail', async () => {
    await expect(
      service.submit({ responses: [{ questionId: 'q1', scoreValue: 4 }] } as any, null),
    ).rejects.toThrow('E-mail obrigatório para avaliação anônima.');
  });

  it('rejeita submissão sem respostas', async () => {
    await expect(
      service.submit({ responses: [], email: 'teste@exemplo.com' } as any, null),
    ).rejects.toThrow('Envie ao menos uma resposta.');
  });

  it('bloqueia reaplicação anônima dentro da janela de 30 dias', async () => {
    prisma.assessmentSubmission.findFirst.mockResolvedValue({ id: 'sub-anterior' });

    await expect(
      service.submit(
        { responses: [{ questionId: 'q1', scoreValue: 4 }], email: 'teste@exemplo.com' } as any,
        null,
      ),
    ).rejects.toThrow(/já realizou o assessment recentemente/);
  });

  it('calcula overallScore como média normalizada 0-100 por domínio', async () => {
    prisma.assessmentSubmission.findFirst.mockResolvedValue(null);
    prisma.assessmentSubmission.create.mockResolvedValue({ id: 'sub-1' });
    prisma.assessmentResponse.findMany.mockResolvedValue([
      { scoreValue: 4, question: { domain: { id: 'd1', key: 'clareza_mental', label: 'Clareza Mental' } } },
      { scoreValue: 2, question: { domain: { id: 'd2', key: 'autoimagem', label: 'Autoimagem' } } },
    ]);
    prisma.assessmentResult.create.mockImplementation(({ data }: any) => Promise.resolve({ id: 'res-1', ...data }));

    const result = await service.submit(
      {
        responses: [
          { questionId: 'q1', scoreValue: 4 },
          { questionId: 'q2', scoreValue: 2 },
        ],
        email: 'teste@exemplo.com',
      } as any,
      null,
    );

    expect(result.status).toBe('completed');
    // domínio 1: 4/4 = 100%; domínio 2: 2/4 = 50%; média = 75%
    expect(prisma.assessmentResult.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ overallScore: 75 }),
      }),
    );
  });
});
