FROM node:26.15.1-slim AS builder
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .
ARG GITHUB_REF_NAME=unknown
ARG GITHUB_SHA=
ARG GITHUB_RELEASE_VERSION=
ARG BUILD_DATE=
ENV PUBLIC_GITHUB_REF_NAME=$GITHUB_REF_NAME
ENV PUBLIC_GITHUB_SHA=$GITHUB_SHA
ENV PUBLIC_GITHUB_RELEASE_VERSION=$GITHUB_RELEASE_VERSION
ENV PUBLIC_BUILD_DATE=$BUILD_DATE
RUN npm run build
RUN npm prune --omit dev

FROM node:26.15.1-slim
# tzdata fehlt in slim; ohne sie faellt TZ still auf UTC zurueck.
RUN apt-get update \
    && apt-get install -y --no-install-recommends tzdata \
    && rm -rf /var/lib/apt/lists/*
ENV TZ=Europe/Berlin
USER node
WORKDIR /app
COPY --chown=node:node --from=builder /app/build build/
COPY --chown=node:node --from=builder /app/node_modules node_modules/
COPY --chown=node:node package.json .
EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "build"]
