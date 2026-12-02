# FamCare

Offline-first family health PWA (illness cases, medicines, childcare, vitals).

## License

- **FamCare application code** — MIT. See [LICENSE](./LICENSE).
- **Bundled third-party libraries** (`vendor/`) — separate MIT licenses from their authors. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) and [NOTICE](./NOTICE).

Update the copyright line in `LICENSE` and `NOTICE` with your name or organisation before publishing if you are the rights holder.

## Run / deploy

1. Keep this folder structure intact (`vendor/` next to `index.html`).
2. Host on GitHub Pages (or any static HTTPS host).
3. Open the site once online so the service worker can cache assets; after that it works offline.

## Privacy

All care data stays in the browser (IndexedDB) on the user’s device unless they export a backup.
