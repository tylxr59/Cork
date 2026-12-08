# Deployment and configuration

## Environment variables

All settings are optional:

| Variable | Default | Description |
| --- | --- | --- |
| `CORK_ADDR` | `:8080` | Address and port to listen on. |
| `CORK_DATA_DIR` | `/data` | Directory holding `cork.db` and `media/` (`./data` outside Docker). |
| `CORK_MAX_UPLOAD_MB` | `25` | Max image size for uploads and remote fetches. |
| `CORK_TRUST_PROXY` | `false` | Set to `true` behind a reverse proxy so `X-Forwarded-For` / `X-Forwarded-Proto` are used for rate limiting and secure cookies. |
| `CORK_ALLOW_PRIVATE_FETCH` | `false` | Allow "save from a website" to fetch private/LAN addresses. Keep off unless you trust every user. |
| `CORK_ADMIN_USERNAME` | *(none)* | With `CORK_ADMIN_PASSWORD`, creates the initial admin account on first start. |
| `CORK_ADMIN_PASSWORD` | *(none)* | Password for the bootstrap admin (minimum 8 characters). |

## Reverse proxy

Set `CORK_TRUST_PROXY=true`. Session cookies are marked `Secure` automatically when the proxy forwards HTTPS. Example with Caddy:

```caddy
cork.example.com {
  reverse_proxy cork:8080
}
```

## Manual Unraid setup

If you prefer not to use `unraid/cork.xml`, go to **Docker → Add Container**, enable **Advanced View**, and configure:

| Field | Value |
| --- | --- |
| **Name** | `Cork` |
| **Repository** | `ghcr.io/tylxr59/cork:latest` |
| **Icon URL** | `https://raw.githubusercontent.com/tylxr59/Cork/main/assets/logo.png` |
| **WebUI** | `http://[IP]:[PORT:8080]/` |
| **Extra Parameters** | `--user 99:100` (required so Cork can write to `appdata`) |
| **Network Type** | `Bridge` |
| **Port** | Container `8080` → Host `8080` (TCP) |
| **Path** | Container `/data` → Host `/mnt/user/appdata/cork` (Read/Write) |

Add `CORK_TRUST_PROXY=true` as a Variable if running behind SWAG, Nginx Proxy Manager, or Traefik. The container image has no shell, so the Unraid **Console** option will not open.

## Backups and password recovery

Stop the container (or run `sqlite3 cork.db ".backup ..."`), then back up the whole data directory (`cork.db` and `media/`). On Unraid, `/mnt/user/appdata/cork` is picked up automatically by the Appdata Backup plugin.

If you lose the only admin password, stop Cork and either update the bcrypt hash in `cork.db` with `sqlite3` or delete `cork.db` to start fresh.
