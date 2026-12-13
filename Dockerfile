FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY vendor ./vendor
RUN npm ci

FROM node:26-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* values are inlined into the client bundle at build time, so they
# must be passed as --build-arg. Passing them only to `docker run` has no effect
# on the already-built bundle.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_STELLAR_RPC
ARG NEXT_PUBLIC_HORIZON_URL
ARG NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE
ARG NEXT_PUBLIC_STELLAR_CONTROLLER
ARG NEXT_PUBLIC_ETHEREUM_RPC
ARG NEXT_PUBLIC_POLYGON_RPC
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_STELLAR_RPC=$NEXT_PUBLIC_STELLAR_RPC \
    NEXT_PUBLIC_HORIZON_URL=$NEXT_PUBLIC_HORIZON_URL \
    NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE=$NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE \
    NEXT_PUBLIC_STELLAR_CONTROLLER=$NEXT_PUBLIC_STELLAR_CONTROLLER \
    NEXT_PUBLIC_ETHEREUM_RPC=$NEXT_PUBLIC_ETHEREUM_RPC \
    NEXT_PUBLIC_POLYGON_RPC=$NEXT_PUBLIC_POLYGON_RPC
RUN npm run build

FROM node:26-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.js ./next.config.js
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
EXPOSE 3000
CMD ["npx", "next", "start"]
