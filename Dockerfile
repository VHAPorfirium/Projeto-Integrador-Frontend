# Multi-stage Dockerfile for Angular SSR (Node runtime)

FROM node:20-alpine AS builder
WORKDIR /app

ARG API_BASE_URL="http://localhost:8080/api"
ARG OPENWEATHER_BASE_URL="https://api.openweathermap.org/data/2.5"
ARG OPENWEATHER_API_KEY="cb21b7d2b606a0dec9828636e0844625"
ARG USE_OPENWEATHER_ONLY="false"

ENV API_BASE_URL=${API_BASE_URL}
ENV OPENWEATHER_BASE_URL=${OPENWEATHER_BASE_URL}
ENV OPENWEATHER_API_KEY=${OPENWEATHER_API_KEY}
ENV USE_OPENWEATHER_ONLY=${USE_OPENWEATHER_ONLY}

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run env:prod && npm run build

# Runtime image
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

# Copy built dist (browser + server)
COPY --from=builder /app/dist ./dist

EXPOSE 4000
CMD [ "node", "dist/projetoIntegradorModulo5/server/server.mjs" ]


