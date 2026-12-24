
FROM node:24-bookworm-slim

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

COPY apps/api/package.json apps/api/package.json
COPY apps/admin/package.json apps/admin/package.json
COPY apps/storefront/package.json apps/storefront/package.json
COPY packages/shared/package.json packages/shared/package.json

RUN npm ci --include=dev

COPY . .

ARG VITE_API_URL
ARG VITE_APP_NAME="AETHER Admin"

ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_APP_NAME=${VITE_APP_NAME}

RUN test -n "$VITE_API_URL"

RUN npm run build:shared
RUN npm run build:api
RUN npm run build --workspace=@aether/admin -- --assetsDir admin-assets

RUN chmod +x apps/api/scripts/start-production.sh

RUN mkdir -p /app/apps/api/storage

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["sh", "/app/apps/api/scripts/start-production.sh"]
