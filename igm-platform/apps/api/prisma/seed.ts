import { PrismaClient, RoleName } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // ---- Papéis (RBAC) ----
  for (const name of Object.values(RoleName)) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } });
  }

  // ---- Super Administrador inicial ----
  const superAdminRole = await prisma.role.findUniqueOrThrow({
    where: { name: RoleName.SUPER_ADMINISTRADOR },
  });
  const passwordHash = await bcrypt.hash('TrocarSenha123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@institutogarciamarques.com' },
    update: {},
    create: {
      email: 'admin@institutogarciamarques.com',
      passwordHash,
      emailVerifiedAt: new Date(),
      profile: { create: { fullName: 'Administrador Instituto' } },
      roles: { create: { roleId: superAdminRole.id } },
    },
  });
  console.log('Super Admin criado:', admin.email);

  // ---- Domínios do SOH Assessment™ ----
  const domains = [
    { key: 'clareza_mental', label: 'Clareza Mental' },
    { key: 'autoimagem', label: 'Autoimagem' },
    { key: 'regulacao_emocional', label: 'Regulação Emocional' },
    { key: 'produtividade', label: 'Produtividade' },
    { key: 'relacionamentos', label: 'Relacionamentos' },
    { key: 'autoconfianca', label: 'Autoconfiança' },
  ];

  for (const d of domains) {
    const domain = await prisma.assessmentDomain.upsert({
      where: { key: d.key },
      update: {},
      create: d,
    });

    await prisma.assessmentQuestion.upsert({
      where: { id: `${d.key}-q1` },
      update: {},
      create: {
        id: `${d.key}-q1`,
        domainId: domain.id,
        orderIndex: 1,
        text: `Pergunta de diagnóstico sobre ${d.label.toLowerCase()}.`,
      },
    });
  }

  // ---- Protocolos™ gratuitos ----
  await prisma.protocol.createMany({
    data: [
      { slug: 'protocolo-alivio-ansiedade', title: 'Alívio Imediato para Ansiedade', isFree: true },
      { slug: 'protocolo-comunicacao-consciente', title: 'Comunicação Consciente', isFree: true },
      { slug: '8-perguntas-que-merecem-atencao', title: '8 Perguntas que Merecem Sua Atenção', isFree: true },
    ],
    skipDuplicates: true,
  });

  // ---- Programas™ como cursos base ----
  await prisma.course.upsert({
    where: { slug: 'quem-pensa-faz-acontecer' },
    update: {},
    create: {
      slug: 'quem-pensa-faz-acontecer',
      title: 'Quem Pensa Faz Acontecer™',
      description: 'Programa de Mentoria de Alta Transformação.',
      level: 'intermediario',
      priceCents: 499900,
      isPublished: true,
    },
  });
  await prisma.course.upsert({
    where: { slug: 'efeito-espelho' },
    update: {},
    create: {
      slug: 'efeito-espelho',
      title: 'Efeito Espelho™',
      description: 'Programa de Mentoria de Autoimagem.',
      level: 'iniciante',
      priceCents: 299900,
      isPublished: true,
    },
  });

  console.log('Seed concluído.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
