FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=builder /app/dist ./dist

EXPOSE 4000
CMD [ "node", "dist/projetoIntegradorModulo5/server/server.mjs" ]


