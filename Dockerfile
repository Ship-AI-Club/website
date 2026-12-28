# ARM64 Node 24 multi-stage Dockerfile for shipai.club (`output: "standalone"`).
#
# Features:
#   - Target-architecture deps + build so native modules (`sharp`) match `linux/arm64`
#   - Installs AWS RDS Global CA bundle (`NODE_EXTRA_CA_CERTS`) for verified TLS to RDS PostgreSQL
#   - Boots via zero-dependency `ssm-env-boot.mjs` to load runtime env/secrets from SSM Parameter Store

FROM public.ecr.aws/docker/library/node:24-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

FROM public.ecr.aws/docker/library/node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Optional public CDN prefix for static client bundle (leave unset when omitted).
ARG NEXT_PUBLIC_MEDIA_CDN_URL

ENV NEXT_TELEMETRY_DISABLED=1
ENV BUILD_STANDALONE=true
ENV SKIP_DB_BUILD_HOOKS=1
# Non-secret build placeholder; discarded in runner stage.
ENV DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build"

RUN npm run build

FROM public.ecr.aws/docker/library/node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/aws-rds-global-bundle.pem

RUN apk add --no-cache ca-certificates wget \
  && wget -qO /etc/ssl/certs/aws-rds-global-bundle.pem https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem \
  && addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --chown=nextjs:nodejs docker/ssm-env-boot.mjs ./ssm-env-boot.mjs

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "ssm-env-boot.mjs", "node", "server.js"]
