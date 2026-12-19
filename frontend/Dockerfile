# syntax=docker/dockerfile:1

# ---- Dependências ----
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---- Build (output: "standalone" no next.config.ts) ----
FROM node:24-alpine AS build
WORKDIR /app
# Endereço da API visto pelo navegador. Atrás do Caddy é a mesma origem, em /api.
# Entra no bundle e no CSP na hora do build, por isso é ARG e não variável de runtime.
ARG NEXT_PUBLIC_API_URL=/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- Runtime: só o servidor standalone, rodando sem root ----
FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
