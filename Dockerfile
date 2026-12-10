# syntax=docker/dockerfile:1

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
ENV ASTRO_TELEMETRY_DISABLED=1
COPY . .
ARG SITE_URL=https://flagrum.online
ARG SITE_HOST=flagrum.online
ENV SITE_URL=${SITE_URL} SITE_HOST=${SITE_HOST}
# DATABASE_URL is only read at request time, not during the build.
RUN npm run build

FROM node:22-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4321
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 4321
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:4321/up || exit 1
CMD ["node", "./dist/server/entry.mjs"]
