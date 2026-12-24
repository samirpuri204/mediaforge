# syntax=docker/dockerfile:1

# ---------- build stage ----------
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

# ---------- runtime stage ----------
FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production \
    PORT=8787 \
    TMP_ROOT=/tmp/mediaforge \
    HOME=/tmp

RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg python3 python3-pip ca-certificates \
 && pip3 install --no-cache-dir --break-system-packages -U yt-dlp \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --system --uid 10001 --home /app mediaforge

WORKDIR /app
COPY --from=build --chown=mediaforge:mediaforge /app/node_modules ./node_modules
COPY --from=build --chown=mediaforge:mediaforge /app/dist ./dist
COPY --chown=mediaforge:mediaforge package.json ./

USER mediaforge
EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]
