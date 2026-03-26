#!/bin/bash
# Piyoway First Deploy Script
# Run ONCE after vps-setup.sh to do the initial deployment
# Must be run as the deploy user: su - deploy

set -e

APP_DIR="/home/deploy/app"
COMPOSE_FILE="infra/docker-compose.prod.yml"

echo "==> [$(date)] Running first deploy..."

cd "$APP_DIR"

# Load DB credentials from infra/.env.prod
if [ ! -f "infra/.env.prod" ]; then
  echo "ERROR: infra/.env.prod not found. Create it first!"
  echo "  See: infra/.env.prod.example"
  exit 1
fi

# Build all containers
echo "==> Building Docker images (this may take 5-10 min on 1 vCPU)..."
docker compose --env-file infra/.env.prod -f "$COMPOSE_FILE" build --no-cache

# Start containers
echo "==> Starting containers..."
docker compose --env-file infra/.env.prod -f "$COMPOSE_FILE" up -d

# Wait for DB to be ready
echo "==> Waiting for PostgreSQL..."
for i in $(seq 1 30); do
  if docker compose --env-file infra/.env.prod -f "$COMPOSE_FILE" exec -T db pg_isready -U piyoway > /dev/null 2>&1; then
    echo "==> PostgreSQL ready"
    break
  fi
  sleep 2
done

# Run migrations
echo "==> Running Prisma migrations..."
docker compose --env-file infra/.env.prod -f "$COMPOSE_FILE" exec -T api npx prisma migrate deploy

# Wait for API
echo "==> Waiting for API to start..."
for i in $(seq 1 60); do
  if curl -sf http://127.0.0.1:4000/api/v1/health > /dev/null 2>&1; then
    echo "==> API healthy after ${i}s"
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "ERROR: API did not start in 60s"
    docker compose --env-file infra/.env.prod -f "$COMPOSE_FILE" logs api --tail=80
    exit 1
  fi
  sleep 1
done

echo ""
echo "==> [$(date)] First deploy complete!"
echo "==> API:  http://127.0.0.1:4000/api/v1/health"
echo "==> Web:  http://127.0.0.1:3000"
echo "==> Next: Run certbot for SSL"
