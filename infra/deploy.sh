#!/bin/bash
# Piyoway Production Deploy Script
# Runs on VPS as the deploy user
# Pulls pre-built Docker images from GHCR (no building on VPS)

set -e

APP_DIR="/home/deploy/app"
COMPOSE_FILE="infra/docker-compose.prod.yml"
ENV_FILE="infra/.env.prod"
BRANCH="dev"
REGISTRY="ghcr.io"

echo "==> [$(date)] Starting deploy from branch: $BRANCH"

cd "$APP_DIR"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERROR: $ENV_FILE not found — create it from infra/.env.prod.example"
  exit 1
fi

# Ensure deploy user owns everything
chown -R deploy:deploy "$APP_DIR" 2>/dev/null || true

# Sync to latest dev
echo "==> Syncing code..."
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"

# Log in to GHCR (use a PAT stored on VPS, or ghcr.io allows anonymous reads for public packages)
if [ -f "/home/deploy/.ghcr-token" ]; then
  echo "==> Logging in to GHCR..."
  cat /home/deploy/.ghcr-token | docker login ghcr.io -u deploy --password-stdin 2>/dev/null || true
fi

# Pull pre-built images (built in GitHub Actions CI — no build on VPS)
echo "==> Pulling pre-built images from GHCR..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" pull api web

# Start DB first and wait for it to be ready
echo "==> Starting database..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" up -d db
echo "==> Waiting for PostgreSQL..."
for i in $(seq 1 40); do
  if docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T db pg_isready -U piyoway -d piyoway_db > /dev/null 2>&1; then
    echo "==> PostgreSQL ready after ${i}s"
    break
  fi
  if [ "$i" -eq 40 ]; then
    echo "ERROR: PostgreSQL not ready in 40s"
    docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" logs db --tail=30
    exit 1
  fi
  sleep 2
done

# Stop and remove old containers so new images are used
echo "==> Stopping old containers..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" stop api web 2>/dev/null || true

echo "==> Removing old containers..."
for attempt in 1 2 3; do
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" rm -f api web 2>/dev/null && break
  echo "Container removal attempt $attempt failed, waiting..."
  sleep 3
done

sleep 2

# Start new containers
echo "==> Starting new containers..."
for attempt in 1 2 3; do
  if docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" up -d api web 2>&1; then
    echo "==> Containers started successfully"
    break
  fi
  echo "WARNING: Container start attempt $attempt failed, retrying in 5s..."
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" stop api web 2>/dev/null || true
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" rm -f api web 2>/dev/null || true
  sleep 5
done

# Wait for API to be healthy (longer timeout — 1 vCPU VPS needs more time)
echo "==> Waiting for API..."
for i in $(seq 1 60); do
  if curl -sf http://127.0.0.1:4000/api/v1/health > /dev/null 2>&1; then
    echo "==> API is healthy after ${i}s"
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "ERROR: API did not become healthy in 60s"
    docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" logs api --tail=80
    exit 1
  fi
  sleep 1
done

# Run Prisma migrations inside the API container
echo "==> Running database migrations..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T -e PRISMA_HIDE_UPDATE_MESSAGE=1 api npx prisma migrate deploy

# Seed database (upsert-based — safe to run on every deploy)
echo "==> Seeding database..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T -e PRISMA_HIDE_UPDATE_MESSAGE=1 api npx prisma db seed

# Sync destination sheet entries into POIs
echo "==> Syncing destination sheet entries..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T api npm run content:sync:apply

# Clear in-memory API cache so updated POIs are visible immediately
echo "==> Restarting API to refresh runtime cache..."
docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" restart api

echo "==> Waiting for API after cache refresh..."
for i in $(seq 1 60); do
  if curl -sf http://127.0.0.1:4000/api/v1/health > /dev/null 2>&1; then
    echo "==> API healthy after restart (${i}s)"
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "ERROR: API did not become healthy after restart"
    docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" logs api --tail=80
    exit 1
  fi
  sleep 1
done

# Remove old/dangling images to save disk space (35GB VPS)
echo "==> Cleaning up old images..."
docker system prune -af --filter "until=1h" 2>/dev/null || true

# Final health check
echo "==> Final health check..."
curl -sf http://127.0.0.1:4000/api/v1/health && echo "" && echo "==> Health check PASSED"

echo "==> [$(date)] Deploy complete!"
