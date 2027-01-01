# ez standard Dockerfile: a build stage for the frontend bundle, then an Alpine
# runtime that runs as the unprivileged `bun` user (uid 1000) with a wget
# healthcheck. Keep the Bun version in step with `bun-version` in .github/workflows.

# ---- build: frontend bundle ----
FROM oven/bun:1.4.5-alpine AS build
WORKDIR /app
COPY frontend/package.json frontend/bun.lock ./frontend/
RUN cd frontend && bun install --frozen-lockfile
COPY frontend ./frontend
RUN cd frontend && bun run build

# ---- runtime ----
FROM oven/bun:1.4.5-alpine
ARG APP_VERSION=dev
LABEL org.opencontainers.image.title="pendek" \
	org.opencontainers.image.source="https://github.com/c4lyp5o/pendek" \
	org.opencontainers.image.licenses="MIT" \
	org.opencontainers.image.version="$APP_VERSION"
# openssl: Prisma picks its engine build from the installed version.
RUN apk add --no-cache tzdata openssl
ENV TZ=Asia/Kuala_Lumpur \
	NODE_ENV=production \
	HOST=0.0.0.0 \
	PORT=5000 \
	DATA_DIR=/data
WORKDIR /app/backend
COPY backend/package.json backend/bun.lock ./
RUN bun install --production --frozen-lockfile --ignore-scripts
COPY backend/prisma ./prisma
# `generate` fetches the query engine and `version` the migration engine, so
# the container needs no download at start, when it can't write here anyway.
RUN bunx prisma generate && bunx prisma version
COPY backend ./
COPY --from=build /app/frontend/dist ../frontend/dist
RUN mkdir -p /data /data/logs && chown -R bun:bun /data
USER bun
VOLUME ["/data"]
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --start-interval=2s --retries=3 \
	CMD wget -qO- "http://127.0.0.1:${PORT}/api/session" >/dev/null || exit 1
# Applies pending migrations, then starts the server.
CMD ["./docker-entrypoint.sh"]
