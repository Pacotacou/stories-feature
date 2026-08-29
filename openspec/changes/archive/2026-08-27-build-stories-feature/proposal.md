## Why

Social media platforms like Instagram and WhatsApp use ephemeral "Stories" to let people share short-lived moments that disappear after 24 hours. This project rebuilds that feature as a standalone, client-side-only frontend: users upload images that exist only in their browser for a single day. It demonstrates the full stories lifecycle (post, replay, swipe, expire) without any backend.

## What Changes

- Adds a responsive Stories rail at the top of the page showing the user's stories plus a "+" button to add a new one.
- Uploading an image resizes it to fit within 1080px x 1920px, converts it to base64, and stores it in `localStorage` with its expiration timestamp.
- Each story is removed automatically once it is 24 hours old (on load and on an interval).
- Clicking a story opens a full-screen viewer; the user can optionally swipe or use arrow keys to move between stories, and dismiss to close.
- The stories rail stays in sync whenever the page loads or a story is added/expires.
- The entire feature runs client-side only, with no server or persistence beyond `localStorage`.

## Capabilities

### New Capabilities
- `stories`: Story posting, list display, 24-hour expiry, and full-screen viewing with optional swipe navigation, all client-side.

### Modified Capabilities
<!-- None - this is a greenfield feature. -->

## Impact

- No backend or external service — the app is entirely client-side (HTML, CSS, JS, `localStorage`).
- Storage budget: base64 images live in `localStorage`, so uploads are resized to a max of 1080px x 1920px to keep storage reasonable.
- All newly created project files live under this repo; no existing specs or code are modified.