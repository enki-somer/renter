FROM node:22-slim

# Set working directory
WORKDIR /app

# Install dependencies needed for native modules
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./
COPY apps/frontend/package*.json ./apps/frontend/
COPY apps/backend/package*.json ./apps/backend/

# Install root dependencies
RUN npm ci

# Install frontend dependencies
RUN cd apps/frontend && npm ci

# Install backend dependencies  
RUN cd apps/backend && npm ci

# Copy application code
COPY . .

# Build the application
ARG NODE_ENV=production
ENV NODE_ENV=$NODE_ENV

# Set PATH to include node_modules/.bin for all workspaces
ENV PATH="/app/node_modules/.bin:/app/apps/frontend/node_modules/.bin:/app/apps/backend/node_modules/.bin:$PATH"

RUN npm run build

# Expose port (adjust based on your needs)
EXPOSE 3000 5000

# Start command (will be overridden by Coolify)
CMD ["echo", "Configure start command in Coolify"]

