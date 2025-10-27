#!/bin/sh

# Set default ports if not provided
FRONTEND_PORT=${PORT:-3000}
BACKEND_PORT=${BACKEND_PORT:-5000}

echo "🚀 Starting application..."
echo "📱 Frontend will run on port $FRONTEND_PORT"
echo "🔧 Backend will run on port $BACKEND_PORT"

# Start both services
cd apps/frontend && PORT=$FRONTEND_PORT npm run start &
cd apps/backend && PORT=$BACKEND_PORT npm run start &
wait

