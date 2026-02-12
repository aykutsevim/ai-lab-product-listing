# =============================================================================
# Stage 1: Development (used by docker-compose.override.yml)
# =============================================================================
FROM node:20-alpine AS dev

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]

# =============================================================================
# Stage 2: Build
# =============================================================================
FROM node:20-alpine AS build

WORKDIR /app

ARG VITE_API_BASE_URL=/api/v1
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# =============================================================================
# Stage 3: Production — copy built files to shared volume
# =============================================================================
FROM alpine:3.20 AS production

# Copy built frontend to a staging directory
COPY --from=build /app/dist /app/dist

# On startup, copy files to the shared volume mount point and exit
CMD ["sh", "-c", "cp -r /app/dist/* /usr/share/nginx/html/ && echo 'Frontend files copied to nginx volume' && tail -f /dev/null"]
