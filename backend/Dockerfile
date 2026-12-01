FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl fonts-dejavu-core && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
COPY backend/prisma ./backend/prisma
RUN npm ci --workspace backend --include-workspace-root=false --ignore-scripts
COPY backend ./backend
RUN npm run prisma:generate -w backend && npm run build -w backend && npm prune --omit=dev --workspace backend --include-workspace-root=false --ignore-scripts
WORKDIR /app/backend
RUN mkdir -p uploads && chown node:node uploads
USER node
EXPOSE 4000
CMD ["sh", "-c", "npx --no-install prisma migrate deploy && node dist/server.js"]
