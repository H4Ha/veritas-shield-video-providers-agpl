FROM denoland/deno:2.9.8 AS source
USER root
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /upstream
RUN git init && git remote add origin https://github.com/iv-org/invidious-companion.git \
 && git fetch --depth=1 origin 07ae73c0f99b55bca98bd83e61fdc25464b70261 \
 && git checkout --detach FETCH_HEAD
COPY config-logging.patch /tmp/config-logging.patch
RUN git apply --check --unidiff-zero /tmp/config-logging.patch && git apply --unidiff-zero /tmp/config-logging.patch && rm -rf .git
COPY public-player.ts ./public-player.ts
RUN deno cache --frozen src/main.ts public-player.ts

FROM denoland/deno:2.9.8
WORKDIR /upstream
COPY --from=source --chown=deno:deno /upstream /upstream
COPY --from=source --chown=deno:deno /deno-dir /deno-dir
USER deno
ENV YT_PLAYER_REQ_LOCATION=file:///upstream/public-player.ts \
    JOBS_YOUTUBE_SESSION_PO_TOKEN_ENABLED=false YOUTUBE_SESSION_OAUTH_ENABLED=false \
    SERVER_BASE_PATH=/ HOST=0.0.0.0 PORT=8282 CACHE_ENABLED=false CACHE_DIRECTORY=/tmp
EXPOSE 8282
ENTRYPOINT ["deno", "run", "--cached-only", "--frozen", "--allow-env", "--allow-sys=hostname", "--allow-net=0.0.0.0:8282,www.youtube.com:443,youtubei.googleapis.com:443,youtube.com:443", "--allow-read=/upstream,/tmp,/var/tmp/youtubei.js", "--allow-write=/tmp,/var/tmp/youtubei.js", "src/main.ts"]
