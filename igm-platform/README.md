# Instituto Garcia Marques™ — Monorepo

## Stack
Next.js · React · TypeScript · Tailwind CSS · Framer Motion · NestJS · Prisma · PostgreSQL · Redis · RabbitMQ · Payload CMS · Docker

## Estrutura
```
apps/
  web/   -> Next.js (App Router) — site institucional, Academia™, Área do Participante™, Admin™
  api/   -> NestJS + Prisma — auth/RBAC, assessments, courses, enrollments, companies, users
  cms/   -> Payload CMS — artigos, páginas, protocolos
docker-compose.yml
```

## Subir tudo com Docker
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
docker compose up --build
```
- Web: http://localhost:3000
- API: http://localhost:4000/api/v1
- CMS (admin): http://localhost:3001/admin
- RabbitMQ (painel): http://localhost:15672 (usuário/senha: igm / igm_password)

## Rodar localmente sem Docker (desenvolvimento)
```bash
# Backend
cd apps/api
npm install
npx prisma migrate dev
npm run prisma:seed
npm run start:dev

# Frontend (outro terminal)
cd apps/web
npm install
npm run dev
```

## Usuário administrador padrão (seed)
- E-mail: `admin@institutogarciamarques.com`
- Senha: `TrocarSenha123!` (trocar imediatamente em produção)

## Testes
```bash
# Backend
cd apps/api && npm test && npm run test:e2e

# Frontend
cd apps/web && npm test && npx playwright test
```

## Deploy
- `web` e `api` publicam imagens Docker (`apps/*/Dockerfile`), prontas para Cloudflare/qualquer orquestrador de containers.
- `api` roda `prisma migrate deploy` automaticamente no start do container (ver `docker-compose.yml`).
- Configurar variáveis de produção substituindo os `.env.example` (segredos JWT, Stripe, banco gerenciado).
