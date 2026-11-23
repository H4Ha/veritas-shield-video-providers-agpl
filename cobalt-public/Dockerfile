FROM ghcr.io/imputnet/cobalt@sha256:59dc9bc86312105d621f678fd917e51a8436e5e2afdce388795760c6be44617f

USER root
COPY --chown=node:node --chmod=0644 public-player.mjs /app/src/processing/services/veritas-public-player.mjs
COPY --chown=node:node --chmod=0644 public-services.mjs /app/src/core/veritas-public-services.mjs
COPY install-public-player.mjs /tmp/install-public-player.mjs
RUN node /tmp/install-public-player.mjs && rm /tmp/install-public-player.mjs
USER node
