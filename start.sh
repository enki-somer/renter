#!/bin/sh

# Set default ports if not provided
FRONTEND_PORT=${PORT:-3000}
BACKEND_PORT=${BACKEND_PORT:-5000}

echo "🚀 Starting application..."
echo "📱 Frontend will run on port $FRONTEND_PORT"
echo "🔧 Backend will run on port $BACKEND_PORT"

# Start backend in background (port 5000)
cd /app/apps/backend && PORT=$BACKEND_PORT npm run start &

# Start frontend (will be the main process, port 3000 or PORT env var)
cd /app/apps/frontend && PORT=$FRONTEND_PORT npm run start

