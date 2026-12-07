# FamCare

Offline-first **personal** family health **record-keeping** PWA
(illness cases, medicines schedule logs, childcare notes, vitals).

## Important — please read

- **Non-commercial only.** Not for sale, not a commercial product or service.
- **Not a medical device or health product.** Not for diagnosis, treatment,
  or clinical decision-making. Personal logging only; seek professional care
  when needed.
- **Data stays on the user’s device** (IndexedDB) unless they export a backup
  or deliberately use **Local Network Sync** with another device they control.
- **Local Network Sync** uses Trystero peer-to-peer (encrypted). Room codes pair
  devices; there is no FamCare cloud that stores health records. Choose
  **Merge** or **Overwrite** each time data is received.

## Licence & copyright

- **FamCare application code** (© 2026 Mr H) — Non-commercial personal-use
  licence. Not licensed for sale, redistribution as a product, or clinical use.
- **Bundled libraries** in `vendor/` — MIT (Meta React; Tailwind Labs). See
  [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
- **Trystero** (sync) — MIT, Dan Motzenbecker — loaded on demand from CDN when
  sync is used.

The designer accepts no liability for decisions made using this app.

## Local Network Sync (user guide)

1. Open **Settings → Local Network Sync** on both devices.
2. Prefer the **same Wi‑Fi**; turn off VPN if pairing is slow.
3. Enter the **same room code** (at least 4 characters) on both devices.
4. Tap **Join** on both. Wait until status shows **paired** (can take 10–30s).
5. When data arrives, the in-app dialog asks:
   - **Merge** — keep records from both sides (same ID → newer wins). Deletes
     do not remove data on the other device.
   - **Overwrite** — replace this device with the other device’s snapshot
     (local-only records disappear; their deletes apply here).
   - **Cancel** — leave local data unchanged.
6. Settings **Merge / Overwrite** toggle is only the default highlight; you can
   choose differently every time.
7. Tap **Leave** when finished.

JSON **export/import** in Settings remains the recommended long-term backup.

## Run

Keep folder structure (`vendor/` beside `index.html`). Host on GitHub Pages or
any static HTTPS host. Open once online so the service worker can cache assets;
then the app works offline. First use of sync needs network access to load the
Trystero library from a CDN.

## Development note

Parts of this project were prepared with assistance from AI coding tools.
The designer (Mr H) remains responsible for review, decisions, and publication.
AI assistance does not change the non-commercial / non-medical nature of the app.
