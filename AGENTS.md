# AGENTS.md

## Stack

Single Go binary (Go 1.27+, pure-Go `modernc.org/sqlite`) embedding a Svelte 5 + TypeScript SPA built with Vite (Node 26+ in `web/`).

## Commands

```sh
# Frontend dev server (proxies /api and /media to :8080)
cd web && npm install && npm run dev

# Go server (in another terminal)
go run ./cmd/cork

# Checks and tests
go test ./...
(cd web && npm run check)

# Production binary (frontend embedded)
(cd web && npm run build) && go build -o cork ./cmd/cork

# Container image
docker build -t cork .
```

## Conventions and pitfalls

- **Distroless container, no shell, non-root.** The image runs as UID 65532 (or `--user 99:100` on Unraid) and uses the `healthcheck` subcommand. Don't assume `/bin/sh` exists in Docker healthchecks or docs.
- **SSRF protection on scraping.** `internal/scrape` blocks private/LAN fetches by default unless `CORK_ALLOW_PRIVATE_FETCH=true`. Keep this enforced for both initial fetches and redirects.
- **Bookmarklet compatibility.** The bookmarklet runs in the user's browser to pull images and prices from JS-heavy or bot-blocked sites (Amazon, Reddit). Preserve structured-data + fallback price parsing and multi-image selection.
- **Version source of truth.** `web/package.json` holds the version checked by the release workflow.

## Releases

1. Bump `version` in `web/package.json`.
2. Push a matching `v<version>` tag.
3. `.github/workflows/release.yml` verifies the tag matches `web/package.json`, runs tests, publishes multi-arch images (`amd64`, `arm64`) to `ghcr.io/tylxr59/cork`, and creates a GitHub Release with standalone binaries and generated notes.
4. Note for brand-new repos/packages: verify the GHCR package visibility is set to **Public** under **Packages → cork → Package settings**.
