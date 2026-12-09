#!/usr/bin/env bash
# RoboHub VPS deploy script — run ON THE SERVER
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> pulling latest code"
git pull --ff-only || echo "  (not a git repo — continuing with local files)"

echo "==> building image"
docker compose -f deploy/docker-compose.yml build --build-arg NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://robohub.ai}"

echo "==> starting services"
docker compose -f deploy/docker-compose.yml up -d

echo "==> waiting for health check"
for i in $(seq 1 30); do
  if docker compose -f deploy/docker-compose.yml ps web | grep -q "healthy"; then
    echo "==> web is healthy after ${i}0s"
    break
  fi
  sleep 10
done

echo "==> done. Check: docker compose -f deploy/docker-compose.yml logs -f web"
