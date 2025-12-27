FROM node:22-slim

# Set working directory
WORKDIR /app

# Install dependencies needed for native modules and Playwright
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libdbus-1-3 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpango-1.0-0 \
    libcairo2 \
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

# Build the application
RUN npm run build

# Install Playwright browsers (needed for PDF generation)
# This must be done after npm install and build
# Since we're using npm workspaces, playwright is installed at root level
RUN npx playwright install chromium || echo "Playwright browser installation failed, but continuing..."

# Make start script executable
RUN chmod +x start.sh

# Create uploads directory (will be mounted as volume in Coolify)
RUN mkdir -p /app/uploads/expenses /app/uploads/profiles

# Expose ports
EXPOSE 3000 5000

# Start both frontend and backend applications
# Frontend: Next.js on port 3000
# Backend: Node.js API on port 5000
CMD ["./start.sh"]

