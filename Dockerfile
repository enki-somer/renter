FROM node:22-slim

# Set working directory
WORKDIR /app

# Install dependencies needed for native modules
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy all package files (including workspaces)
COPY package*.json ./
COPY apps/frontend/package*.json ./apps/frontend/
COPY apps/backend/package*.json ./apps/backend/

# Install all dependencies including devDependencies (needed for build)
# Don't set NODE_ENV=production before npm ci, it skips devDependencies
RUN npm ci --include=dev

# Copy application code
COPY . .

# Build the application
ARG NODE_ENV=production
ENV NODE_ENV=$NODE_ENV

# Set PATH to include node_modules/.bin (npm workspaces hoists all deps to root)
ENV PATH="/app/node_modules/.bin:$PATH"

RUN npm run build

# Make start script executable
RUN chmod +x start.sh

# Create uploads directory and declare as volume for persistent storage
RUN mkdir -p /app/uploads/expenses /app/uploads/profiles
VOLUME ["/app/uploads"]

# Expose ports
EXPOSE 3000 5000

# Start both frontend and backend applications
# Frontend: Next.js on port 3000
# Backend: Node.js API on port 5000
CMD ["./start.sh"]

