# Veritas Shield — AGPL-3.0 Corresponding Source (Video Provider Sidecars)

This repository provides the Corresponding Source, build recipes, and dated modification notices for the two GNU Affero General Public License v3.0 (AGPL-3.0) open-source sidecar images operated by Veritas Shield for anonymous, public-link video acquisition:

1. **`cobalt-public/`** (`veritas-cobalt-public`) — modified build of [`imputnet/cobalt`](https://github.com/imputnet/cobalt)
2. **`companion/`** (`veritas-companion`) — modified build of [`iv-org/invidious-companion`](https://github.com/iv-org/invidious-companion)

Both modified services run privately on Veritas Shield's own server with no host-published ports, no user credentials or cookies, and no external proxy or token-minting service.

## Upstream Versions, Licences, and Deployed Image IDs

| Service | Upstream Project | Licence | Exact Upstream Pin | Deployed Production Image ID (linux/amd64, recorded 2026-12-01) |
| :--- | :--- | :--- | :--- | :--- |
| `veritas-cobalt-public` | [`imputnet/cobalt`](https://github.com/imputnet/cobalt/tree/a636575b09de1fc55d9b8cd98cac88f5f2f16b42) | AGPL-3.0 | Version `11.7.1`, commit `a636575b09de1fc55d9b8cd98cac88f5f2f16b42`, base image `ghcr.io/imputnet/cobalt@sha256:59dc9bc86312105d621f678fd917e51a8436e5e2afdce388795760c6be44617f` | `sha256:a140820a2465095d959e466e9a0a225e771a3d9ccc11ce5ed617eb6d26f6a052` |
| `veritas-companion` | [`iv-org/invidious-companion`](https://github.com/iv-org/invidious-companion/tree/07ae73c0f99b55bca98bd83e61fdc25464b70261) | AGPL-3.0 | Commit `07ae73c0f99b55bca98bd83e61fdc25464b70261` (built on `denoland/deno:2.9.8`) | `sha256:c08b218e980fd11340729dba37908de6007bfdaed3bca61f36f95d1e709995fd` |

## Upstream Source Archives

The complete pinned upstream source trees for both commits are distributed alongside this repository as checksummed release assets on tags [`v2026-12-01`](https://github.com/H4Ha/veritas-shield-video-providers-agpl/releases/tag/v2026-12-01) and [`v2026-11-23`](https://github.com/H4Ha/veritas-shield-video-providers-agpl/releases/tag/v2026-11-23):

- `cobalt-a636575b09de1fc55d9b8cd98cac88f5f2f16b42.tar.gz` (`imputnet/cobalt` commit `a636575b09de1fc55d9b8cd98cac88f5f2f16b42`)
- `invidious-companion-07ae73c0f99b55bca98bd83e61fdc25464b70261.tar.gz` (`iv-org/invidious-companion` commit `07ae73c0f99b55bca98bd83e61fdc25464b70261`)
- `UPSTREAM-ARCHIVES.sha256` (SHA-256 checksums for both archives)

## Modification Notice (AGPL-3.0 §5(a))

Both upstream projects were modified by Veritas Shield as dated below.

### `cobalt-public/` (`imputnet/cobalt` 11.7.1) — modifications recorded 2026-11-22

- `install-public-player.mjs`: build-time patcher applied to `/app/src/processing/services/youtube.js` and `/app/src/core/api.js` inside the pinned upstream image.
- `public-player.mjs`: strips YouTube cookies and session tokens, enforces a single anonymous Web player request, and refuses login/age/private/live/DRM streams and videos over 600 seconds.
- `public-services.mjs`: intersects an API key's `allowedServices` with the fixed 14-item allowlist (`bilibili`, `bsky`, `facebook`, `loom`, `newgrounds`, `ok`, `pinterest`, `reddit`, `rutube`, `snapchat`, `streamable`, `tiktok`, `twitch`, `youtube`) and exposes `veritasPublicYouTube` / `veritasPublicRoutes` markers on `GET /`.

### `companion/` (`iv-org/invidious-companion` `07ae73c0`) — modified 2026-11-19, updated 2026-11-23 and 2026-11-29

- `config-logging.patch` (2026-11-19): replaces the startup log line in `src/lib/helpers/config.ts` so the configured server secret key is not printed to container logs.
- `public-player.ts` (2026-11-19, updated 2026-11-23 and 2026-11-29): loaded via upstream `YT_PLAYER_REQ_LOCATION`; rejects any logged-in, cookie-bearing, or PO-token session, sends a single anonymous `ANDROID` `/player` request with no access-expansion flags, and when `reply.data` contains `streamingData`, strips `streamingData` on any non-`OK` playability status and, when `playabilityStatus.status === "OK"`, verifies that `ECATCHER` tracking entries have well-formed `params` arrays and an unambiguous single `client.name` equal to `"ANDROID"` (throwing `COMPANION_PROTOCOL_ERROR` otherwise).

## Building the Images

Verify the recipe and patch file checksums before building:

```bash
sha256sum -c CHECKSUMS.sha256
```

Build `veritas-cobalt-public` (linux/amd64) from the pinned upstream image digest:

```bash
docker build --platform linux/amd64 -t veritas-cobalt-public:local ./cobalt-public
```

Build `veritas-companion` (linux/amd64) from the pinned upstream commit:

```bash
docker build --platform linux/amd64 -t veritas-companion:local ./companion
```

Both recipes build from the recorded upstream revisions. Because `companion/Dockerfile` uses the `denoland/deno:2.9.8` tag and installs `git` and `ca-certificates` from Debian APT during the build stage, freshly built container image IDs may differ from the deployed image IDs recorded in the table above.

Both containers expect operator-supplied runtime configuration (such as an API key file for `veritas-cobalt-public` and a 16-character alphanumeric `SERVER_SECRET_KEY` for `veritas-companion`) passed at runtime; no secrets or environment files are stored in this repository.

## Licence

Both modified works and all modifications in this repository are licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. See [`LICENSE`](LICENSE), [`cobalt-public/LICENSE`](cobalt-public/LICENSE), and [`companion/LICENSE`](companion/LICENSE).
