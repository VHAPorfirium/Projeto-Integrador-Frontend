# Multi-stage Dockerfile for Angular SSR (Node runtime)

FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# Runtime image
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

# Copy built dist (browser + server)
COPY --from=builder /app/dist ./dist

EXPOSE 4000
CMD [ "node", "dist/projetoIntegradorModulo5/server/server.mjs" ]


