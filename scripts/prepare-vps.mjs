/**
 * Docker + nginx deployment for RoboHub on a real overseas VPS.
 *
 * Target: Hetzner CX23 (Falkenstein/Nuremberg/Helsinki) or any Ubuntu 24.04 VPS
 * Cost: ~€5.99/mo ($6.07) — 2 vCPU / 4 GB RAM / 40 GB NVMe / 20 TB traffic
 *
 * What it runs:
 *   - robohub-web : Next.js 15 standalone server (SSR + node:sqlite + API routes)
 *   - Caddy       : automatic HTTPS (Let's Encrypt) + reverse proxy + HTTP/3
 *   - volume      : ./data (the SQLite DB lives here, survives rebuilds)
 *
 * Deploy:  ./scripts/deploy-vps.sh
 * Then:    ssh user@host 'cd /opt/robohub && ./scripts/deploy-vps.sh'
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const out = path.join(ROOT, 'deploy');
fs.mkdirSync(out, { recursive: true });

const dockerfile = `# RoboHub production image — Next.js 15 standalone + node:sqlite
FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# deps (needed for the standalone server output)
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev --ignore-scripts || npm install --omit=dev --ignore-scripts

# build
FROM base AS builder
COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts
COPY . .
# NEXT_PUBLIC_SITE_URL must match the public domain at build time
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npm run build

# runtime
FROM base AS runner
RUN groupadd --system --gid 1001 nodejs && useradd --system --uid 1001 nextjs
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data
RUN mkdir -p /app/data && chown -R nextjs:nodejs /app
USER nextjs
EXPOSE 3000
ENV PORT=3000 HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
`;

const compose = `services:
  web:
    build:
      context: ..
      dockerfile: deploy/Dockerfile
      args:
        NEXT_PUBLIC_SITE_URL: \${NEXT_PUBLIC_SITE_URL:-http://localhost:3000}
    restart: unless-stopped
    env_file:
      - .env.production
    volumes:
      - ../data:/app/data          # SQLite DB persists across rebuilds
    expose:
      - "3000"
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/en').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 30s
      timeout: 5s
      retries: 3

  caddy:
    image: caddy:2-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
      - "443:443/udp"     # HTTP/3
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
      - caddy_config:/config
    depends_on:
      web:
        condition: service_healthy

volumes:
  caddy_data:
  caddy_config:
`;

const caddyfile = `# RoboHub — Caddy reverse proxy with automatic HTTPS.
# Replace robohub.ai with your real domain before deploying.
robohub.ai {
  encode zstd gzip

  # security headers
  header {
    Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
    X-Content-Type-Options "nosniff"
    X-Frame-Options "SAMEORIGIN"
    Referrer-Policy "strict-origin-when-cross-origin"
    Permissions-Policy "camera=(), microphone=(), geolocation=()"
    -Server
  }

  # AI crawlers get the same content — no cloaking
  @ai path /llms.txt /llms-full.txt
  header @ai Cache-Control "public, max-age=3600"

  # static assets — long cache, immutable
  @static path /_next/* /icon* /og.png /manifest.json
  header @static Cache-Control "public, max-age=31536000, immutable"

  # HTML — short cache so deploys propagate fast
  @html {
    path *.html
    header Cache-Control "public, max-age=0, must-revalidate"
  }

  reverse_proxy web:3000
}
`;

const envExample = `# Copy to .env.production on the VPS and fill in.
NODE_ENV=production
NEXT_PUBLIC_SITE_URL=https://robohub.ai
# Optional: OpenAI-compatible LLM for the AI assistant (rule engine works without it)
# OPENAI_API_KEY=
# OPENAI_BASE_URL=https://api.openai.com/v1
# OPENAI_MODEL=gpt-4o-mini
`;

const deployScript = `#!/usr/bin/env bash
# RoboHub VPS deploy script — run ON THE SERVER
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> pulling latest code"
git pull --ff-only || echo "  (not a git repo — continuing with local files)"

echo "==> building image"
docker compose -f deploy/docker-compose.yml build --build-arg NEXT_PUBLIC_SITE_URL="\${NEXT_PUBLIC_SITE_URL:-https://robohub.ai}"

echo "==> starting services"
docker compose -f deploy/docker-compose.yml up -d

echo "==> waiting for health check"
for i in \$(seq 1 30); do
  if docker compose -f deploy/docker-compose.yml ps web | grep -q "healthy"; then
    echo "==> web is healthy after \${i}0s"
    break
  fi
  sleep 10
done

echo "==> done. Check: docker compose -f deploy/docker-compose.yml logs -f web"
`;

fs.writeFileSync(path.join(out, 'Dockerfile'), dockerfile, 'utf8');
fs.writeFileSync(path.join(out, 'docker-compose.yml'), compose, 'utf8');
fs.writeFileSync(path.join(out, 'Caddyfile'), caddyfile, 'utf8');
fs.writeFileSync(path.join(out, '.env.production.example'), envExample, 'utf8');
fs.writeFileSync(path.join(out, 'deploy-vps.sh'), deployScript, 'utf8');

console.log('=== VPS deploy files written to deploy/ ===\n');
console.log('  deploy/Dockerfile');
console.log('  deploy/docker-compose.yml');
console.log('  deploy/Caddyfile');
console.log('  deploy/.env.production.example');
console.log('  deploy/deploy-vps.sh\n');
console.log('Server-side steps (on the VPS):');
console.log('  1. apt install -y docker.io docker-compose-plugin');
console.log('  2. git clone https://github.com/AndyZhuang/robohub /opt/robohub');
console.log('  3. cd /opt/robohub && cp deploy/.env.production.example deploy/.env.production');
console.log('     nano deploy/.env.production     # set NEXT_PUBLIC_SITE_URL');
console.log('  4. bash deploy/deploy-vps.sh');
console.log('  5. point your domain A record at the server IP');
console.log('     (Caddy issues a Let\'s Encrypt cert automatically on first request)');
console.log('\nResulting stack:');
console.log('  - Next.js 15 SSR on :3000 (internal only)');
console.log('  - Caddy :80/:443 public, auto TLS + HTTP/3');
console.log('  - SQLite persisted in /opt/robohub/data');
console.log('  - npm run deploy:prepare build must run on server (uses standalone output)');
