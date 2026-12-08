<p align="center">
  <img src="assets/logo.png" alt="Cork logo" width="96" height="96">
</p>

<h1 align="center">Cork</h1>

<p align="center">
  A self-hosted pinboard for organizing images, links, and product prices into boards.
</p>

<p align="center">
  <a href="https://github.com/tylxr59/Cork/releases/latest">Latest release</a> ·
  <a href="https://github.com/tylxr59/Cork/pkgs/container/cork">Docker image</a> ·
  <a href="docs/deployment.md">Deployment guide</a> ·
  <a href="LICENSE">MIT License</a>
</p>

---

Cork is a private, Pinterest-style board for your own server. Save images from your computer or any website, sort them into boards, drag them into whatever order you want, and keep links and product prices attached. Everything lives in one SQLite database and an image folder, with no feeds, follows, or cloud dependencies.

## Highlights

- **Boards and drag-to-reorder.** Arrange both pins and boards by dragging (press and hold on touchscreens).
- **Save from anywhere.** Upload, drag-and-drop, paste from the clipboard, bulk-drop folders, paste a URL, or use the **Pin to Cork** bookmarklet.
- **Price snapshots.** Pinning from a shop records the item's price and currency as of the day you saved it, editable anytime.
- **Multi-user and shareable.** Private boards per user with admin controls, plus read-only public links for boards you want to share.
- **Lightweight.** Single ~25 MB Go binary with an embedded Svelte UI and SQLite, using about 30 MB of RAM at idle.

## Quick start

Open `http://your-server:8080` after starting. The first account you create becomes the admin. Standalone binaries are also attached to each [release](https://github.com/tylxr59/Cork/releases/latest).

### Docker

```sh
docker run -d --name cork --restart unless-stopped \
  -p 8080:8080 -v cork-data:/data \
  ghcr.io/tylxr59/cork:latest
```

### Docker Compose

Uses the [`docker-compose.yml`](docker-compose.yml) in this repo:

```sh
curl -O https://raw.githubusercontent.com/tylxr59/Cork/main/docker-compose.yml
docker compose up -d
```

### Unraid

Download the template from the Unraid terminal:

```sh
wget -O /boot/config/plugins/dockerMan/templates-user/my-Cork.xml \
  https://raw.githubusercontent.com/tylxr59/Cork/main/unraid/cork.xml
```

Then go to **Docker → Add Container**, choose **Cork** from the **Template** dropdown, and click **Apply**.

See [docs/deployment.md](docs/deployment.md) for manual Unraid setup, environment variables, reverse proxy config, and backups.

## Usage notes

- **Bookmarklet:** Open **Settings** and drag **Pin to Cork** to your bookmarks bar. Because it reads images and prices directly in your browser, it works on sites that block server fetches (like Amazon and Reddit).
- **Public boards:** Use **Make public** on any board to generate a read-only share link.
- **Accounts:** Admins can toggle open sign-ups, add users, and reset passwords from the account menu.

## Troubleshooting

- **`data directory /data is not writable`:** The container runs as UID 65532. Use a named volume, `chown -R 65532:65532 ./data` on a bind mount, or pass `--user 99:100` on Unraid.
- **Site returns no images or `403`:** Many shops block server-side scraping. Use the bookmarklet (re-drag it from Settings if you have an older copy) or paste/upload the image directly.
- **Signed out behind a reverse proxy:** Set `CORK_TRUST_PROXY=true` and access Cork over HTTPS end-to-end.

## License

MIT. See [LICENSE](LICENSE). Built with [Svelte](https://svelte.dev), [Vite](https://vite.dev), [SortableJS](https://sortablejs.github.io/Sortable/), [Lucide](https://lucide.dev), and [modernc.org/sqlite](https://modernc.org/sqlite).
