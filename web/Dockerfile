# syntax=docker/dockerfile:1.7
# =============================================================================
# HYTANO Web (Next.js 15 App Router — Washi Editorial)
# Multi-stage Dockerfile ho tro ca 2 che do:
#   - target: dev     -> Hot-reload local development (docker compose --profile dev)
#   - target: runner  -> Production standalone image nhe, non-root (mac dinh)
# =============================================================================

ARG NODE_VERSION=22-alpine

# -----------------------------------------------------------------------------
# 1. Base image
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# -----------------------------------------------------------------------------
# 2. Dependencies layer
# -----------------------------------------------------------------------------
FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then \
      npm ci --include=dev --no-audit --no-fund; \
    else \
      npm install --include=dev --no-audit --no-fund; \
    fi

# -----------------------------------------------------------------------------
# 3. Development target (Hot Reload)
# -----------------------------------------------------------------------------
FROM base AS dev
ENV NODE_ENV=development
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0", "--port", "3000"]

# -----------------------------------------------------------------------------
# 4. Production builder (Standalone output)
# -----------------------------------------------------------------------------
FROM base AS builder
ENV DOCKER_BUILD=1
ENV NODE_ENV=production

ARG NEXT_PUBLIC_SITE_URL=http://localhost:3110
ARG NEXT_PUBLIC_POCKETBASE_URL=http://localhost:3115
ARG NEXT_PUBLIC_MEALIE_URL=http://localhost:3116
ARG NEXT_PUBLIC_UMAMI_WEBSITE_ID=
ARG NEXT_PUBLIC_UMAMI_SRC=http://localhost:3111/script.js
ARG NEXT_PUBLIC_NOINDEX=true

ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_POCKETBASE_URL=${NEXT_PUBLIC_POCKETBASE_URL}
ENV NEXT_PUBLIC_MEALIE_URL=${NEXT_PUBLIC_MEALIE_URL}
ENV NEXT_PUBLIC_UMAMI_WEBSITE_ID=${NEXT_PUBLIC_UMAMI_WEBSITE_ID}
ENV NEXT_PUBLIC_UMAMI_SRC=${NEXT_PUBLIC_UMAMI_SRC}
ENV NEXT_PUBLIC_NOINDEX=${NEXT_PUBLIC_NOINDEX}

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# -----------------------------------------------------------------------------
# 5. Production runner (Minimal non-root Alpine image)
# -----------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/ || exit 1

CMD ["node", "server.js"]
