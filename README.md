# 24-Hour Stories

A client-side-only Stories feature in the spirit of Instagram and WhatsApp: post a photo, view it full-screen with swipe or keyboard navigation, and watch it fade away exactly 24 hours later.

## What it does

- **Post** — tap the "+" ring to upload an image. It is resized to fit within 1080 × 1920 px, encoded as JPEG, and stored in your browser's `localStorage`.
- **Watch** — click a story to open a full-screen viewer with a countdown ("Expires in 17h 42m") and a hairline progress bar that drains as its life runs out.
- **Navigate** — move between stories with on-screen controls, `←`/`→` arrow keys, or swipe gestures. Advancing past the last story closes the viewer.
- **Expire** — every story is removed automatically once it is 24 hours old, checked on load and continuously while the page is open.
- **The draining ring** — each thumbnail wears a ring whose arc and color decay from amber-gold to spent greige in real time, so the time remaining is visible at a glance.

There is no server, database, or account. Everything lives in the browser and works fully offline.

## Tech stack

- [Vite](https://vitejs.dev/) + TypeScript
- Vanilla DOM rendering — no UI framework
- `localStorage` for persistence
- System font stacks only (no runtime network requests)

## Getting started

Requires Node.js 20+.

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Lint-free production build (runs the TypeScript check, then bundles)
npm run build

# Preview the production build locally
npm run preview
```

Open the printed local URL (default `http://localhost:5173`).

## Storage notes

- Images are downscaled to at most 1080 × 1920 and encoded as JPEG (quality 0.85) before storage, keeping `localStorage` usage reasonable.
- Base64 inflates binary by ~33%; a few stories fit comfortably under the usual ~5 MB quota.
- If the quota is full, the app shows a "storage is full" message; space frees up as stories expire after 24 hours.
- Clear the `stories:v1` key (or the whole `localStorage` entry for the site) to reset the feature.

## How to verify

1. `npm run dev`, then add a photo — it appears in the rail with a full amber ring.
2. Click the thumbnail: the viewer opens with the countdown and progress bar.
3. Navigate with arrow keys, the on-screen controls, or a horizontal swipe; `Esc` or clicking `×` closes it.
4. Advancing past the last story closes the viewer and dims previously viewed rings.
5. To simulate expiry, set a story's `createdAt` in your browser's `localStorage` (`stories:v1`) to `Date.now() - 86400000`, reload, and confirm it disappears within a minute.
6. With the network disabled (DevTools → Network → Offline), posting, viewing, and expiry all still work.

## License

[MIT](./LICENSE)