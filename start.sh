#!/bin/sh

# Set default ports if not provided (do not inherit global PORT)
FRONTEND_PORT=${FRONTEND_PORT:-3000}
BACKEND_PORT=${BACKEND_PORT:-5000}

echo "🚀 Starting application..."
echo "📱 Frontend will run on port $FRONTEND_PORT"
echo "🔧 Backend will run on port $BACKEND_PORT"

# Run database migrations before starting backend
echo "🔄 Running database migrations..."
cd /app/apps/backend
if npm run migrate:prod; then
  echo "✅ Migrations completed successfully"
else
  echo "⚠️  Migration failed or no migrations to run"
fi

# Start backend in background (port 5000)
cd /app/apps/backend && PORT=$BACKEND_PORT npm run start &

# Start frontend (bind to 0.0.0.0 on FRONTEND_PORT)
cd /app/apps/frontend && PORT=$FRONTEND_PORT npm run start -- -p $FRONTEND_PORT -H 0.0.0.0

