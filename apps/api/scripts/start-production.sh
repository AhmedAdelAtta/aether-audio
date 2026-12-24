
#!/bin/sh

set -eu

cd /app

echo "================================"
echo "Starting AETHER production"
echo "================================"

echo "Applying database migrations..."
npm run db:deploy

echo "Synchronizing initial assets..."
npm run assets:sync

if [ "${ALLOW_PRODUCTION_SEED:-false}" = "true" ]; then
  echo "Initializing catalogue..."
  npm run prisma:seed --workspace=@aether/api
fi

echo "Starting AETHER API and admin dashboard..."

cd /app/apps/api

exec node dist/main.js
