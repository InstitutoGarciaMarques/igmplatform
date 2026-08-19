FROM node:20-alpine AS builder
WORKDIR /app
COPY apps/cms/package.json apps/cms/package-lock.json* ./
RUN npm install
COPY apps/cms ./
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app ./
EXPOSE 3001
CMD ["npm", "run", "start"]
