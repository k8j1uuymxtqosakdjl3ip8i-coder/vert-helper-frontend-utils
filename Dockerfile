# ---- Stage 1: Build ----
FROM node:22-trixie-slim AS builder
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

RUN npm install -g promise-retry && npm install -g pnpm

RUN npm install -g tar@7.5.10

COPY package.json pnpm-workspace.yaml ./

ENV CI=true

COPY . .
RUN pnpm install --no-frozen-lockfile
RUN pnpm run build

RUN pnpm prune --prod

# ---- Stage 2: Production ----
FROM gcr.io/distroless/nodejs22-debian13:nonroot AS build_stage


WORKDIR /app

COPY --from=builder --chown=nonroot:nonroot /app/node_modules ./node_modules
COPY --from=builder --chown=nonroot:nonroot /app/build ./build
COPY --from=builder --chown=nonroot:nonroot /app/public ./public
COPY --from=builder --chown=nonroot:nonroot /app/package.json ./

EXPOSE 8080

ENV NODE_ENV=production
ENV PORT=8080

USER nonroot

#Se estiver usando o REMIX:
CMD ["./node_modules/@remix-run/serve/dist/cli.js", "./build/server/index.js"]
