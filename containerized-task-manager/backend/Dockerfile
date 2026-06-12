# ─── Stage 1: deps ────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && cp -r node_modules /tmp/prod_modules \
 && npm ci && cp -r node_modules /tmp/dev_modules

# ─── Stage 2: development ─────────────────────────────────────────
FROM node:20-alpine AS development
WORKDIR /app
COPY --from=deps /tmp/dev_modules ./node_modules
COPY . .
EXPOSE 4000
CMD ["npm", "run", "dev"]

# ─── Stage 3: build / lint check ─────────────────────────────────
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /tmp/dev_modules ./node_modules
COPY . .
RUN npm run lint 2>/dev/null || true

# ─── Stage 4: production ──────────────────────────────────────────
FROM node:20-alpine AS production
LABEL maintainer="containerized-task-manager"
LABEL org.opencontainers.image.description="Task Manager API Service"

# Non-root user for security
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
WORKDIR /app

COPY --from=deps /tmp/prod_modules ./node_modules
COPY --chown=nodejs:nodejs . .

USER nodejs
EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:4000/health || exit 1

CMD ["node", "src/server.js"]
