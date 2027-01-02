#!/bin/bash

# Production deployment script for EXETATEST
# This script starts the API in production mode with Neon Cloud Database

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "🚀 Starting EXETATEST in Production Mode"
echo "==============================================="

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo "❌ Error: .env.production file not found!"
    echo "   Please copy .env.production.example to .env.production and set your production environment variables."
    exit 1
fi

# Check if Docker is running
if ! docker info >/dev/null 2>&1; then
    echo "❌ Error: Docker is not running!"
    echo "   Please start Docker and try again."
    exit 1
fi

# Load production environment for Compose interpolation and host-side migrations
set -a
# shellcheck disable=SC1091
source .env.production
set +a

if [ -z "${DATABASE_URL:-}" ]; then
    echo "❌ Error: DATABASE_URL is not set in .env.production!"
    echo "   Set it to the Neon Cloud connection string."
    exit 1
fi

if [[ "${DATABASE_URL}" == *"YOUR-NEON-HOST"* ]] || [[ "${DATABASE_URL}" == *"USER:PASSWORD"* ]]; then
    echo "❌ Error: DATABASE_URL still contains placeholder values!"
    echo "   Replace them with the real Neon Cloud connection string."
    exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
    echo "❌ Error: npm is required to apply database migrations."
    exit 1
fi

if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies for migrations..."
    npm ci
fi

# Neon Cloud is already running, so apply schema before the API starts.
# The production image ships compiled JavaScript only, so migrations run on the host.
echo "📜 Applying latest schema with Sequelize..."
NODE_ENV=production npm run db:migrate

echo ""
echo "📦 Building and starting production container..."
echo "   - Using Neon Cloud Database (no Neon Local proxy)"
echo "   - Running in optimized production mode"
echo ""

# Start production environment
docker compose -f docker-compose.prod.yml --env-file .env.production up --build -d

echo "⏳ Waiting for the API container to be ready..."
APP_PORT="${PORT:-9080}"
READY=false
for attempt in $(seq 1 30); do
    if command -v curl >/dev/null 2>&1; then
        if curl -fsS "http://localhost:${APP_PORT}/api/sections" >/dev/null 2>&1; then
            READY=true
            break
        fi
    elif [ "$(docker inspect -f '{{.State.Running}}' exetatest-api-prod 2>/dev/null || true)" = "true" ]; then
        READY=true
        break
    fi
    sleep 2
done

if [ "$READY" != "true" ]; then
    echo "❌ Error: API container did not become ready."
    echo "   Check logs with: docker logs exetatest-api-prod"
    exit 1
fi

echo ""
echo "🎉 Production environment started!"
echo "   Application: http://localhost:${APP_PORT}"
echo "   Logs: docker logs exetatest-api-prod"
echo ""
echo "Useful commands:"
echo "   View logs: docker logs -f exetatest-api-prod"
echo "   Stop app: docker compose -f docker-compose.prod.yml down"
