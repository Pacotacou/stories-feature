## Context

Greenfield, client-side-only Stories feature (see proposal.md — Why). No backend, no accounts, no shared feed: a single user's ephemeral photo stories living in their own browser for 24 hours. The feature must work with zero network (specs/stories/spec.md — Client-side only and responsive), which rules out any dependency that needs a CDN or font server at runtime. Storage lives entirely in `localStorage`, which caps us around 5MB and forces an image pipeline that downscales before encoding.

## Goals / Non-Goals

**Goals:**
- A working post → replay → swipe → expire loop with the least moving parts (understandable by one person).
- A distinctive visual identity whose core element literally encodes "time left," so ephemerality is visible, not just timer text.
- Correct, boring handling of storage, quota, and image decode so no backend is ever needed.

**Non-Goals:**
- No server, database, auth, or sync between devices/browsers (out of scope of the brief).
- No video, text-on-photo, stickers, or reply features.
- No "watched by friends" semantics — viewed state is only the current user's own (marks a story as seen locally).

## Decisions

**1. Vanilla TypeScript + Vite, no UI framework.**
A render/expire/navigate feature with one screen is well served by plain DOM + small state. Everything else (React, Svelte, etc.) adds a build-size and mental dependency the feature doesn't need.
- *Alternative considered:* React — rejected, no component tree scale or team to justify it.

**2. Single `localStorage` JSON document under one key.**
`stories:v1` → `{ stories: [{ id, dataUrl, createdAt, viewed }] }`. One atomic read/write per change keeps consistency trivially simple (no multi-key tombstone bugs). `createdAt` is a millisecond epoch; expiry = `createdAt + 86_400_000`.
- *Alternative considered:* one key per story + index key — rejected; more write paths, partial-failure surface.

**3. Server-side-style image pipeline, but in the browser:**
FileReader → `dataURL → <img>` → draw to a canvas scaled to **fit within 1080×1920 preserving aspect**, then `canvas.toDataURL("image/jpeg", 0.85)` → drop canvas. Downscaling happens in-browser; the encoded string is what's stored.
- *Alternative considered:* store the raw file — rejected; blows past quota fast and defeats the 1080×1920 constraint in goal.md.
- *Trade-off:* JPEG drops alpha transparency; acceptable for camera photos, and massively smaller than base64 PNG.

**4. Non-blocking expiry: prune on load, then a low-frequency interval.**
On boot, drop every story older than 24h. While open, a 60s interval re-prunes, so a story that crosses its deadline disappears without a reload. `viewed` state decays only by time, never manually.

**5. Structure of the sheet (CSS-first, no grid library).**
CSS custom properties carry the palette tokens (below); one stylesheet, BEM-ish class names, `scroll-snap` rail, `clamp()` sizing for responsive scale, `:focus-visible` outlines, `prefers-reduced-motion` handling.
- *Alternative considered:* a component/tailwind setup — rejected; no reuse need across an app.

**6. Viewer = full-viewport overlay with index state.**
Open on thumbnail click; `prev/next` via on-screen controls, arrow keys, Escape, and swipe (pointer events: pointerdown → pointermove → decide direction on horizontal delta past threshold). Advance past the last story closes the viewer and marks it viewed. Progress bar per story drains live from remaining-time ratio.

**7. Visual direction — "photographs under a dying clock":**
Ephemerality is the subject, so the identity encodes it. Signature element: **the draining ring**. Every story thumbnail wears a circular ring whose arc length — and hue — drains from full **amber-gold** (fresh) to empty **greige** (spent) across its 24h life, updating live. The "+" button is an empty dashed greige ring, the "open slot." The viewer sits on a deep, near-black warm stage so photos pop; a hairline timer bar + mono countdown ("EXPIRES IN 17H 42M") sits atop. Every decorative choice is quiet except the rings — the one place we spend boldness.

Tokens:
- `--ink: #171512` — warm near-black, text & chrome
- `--paper: #EDE8DF` — warm shell page ground
- `--umber: #3D352C` — hairlines, dividers, solid controls
- `--greige: #6E6457` — secondary text, spent-ring state
- `--amber: #D9A441` — the "life" color: fresh rings, countdown digits
- `--stage: #0C0B09` — viewer backdrop
- `--flash: #FFFFFF` — image backing / toast text, used sparingly

Type: system stacks only (offline constraint). Display/data voices in `ui-monospace` for timecode reads (countdown, eyebrow labels like "24-HOUR STORIES"); UI/body in the platform system-sans. Personality comes from treatment (letter-spaced uppercase eyebrows, tight tracking on counts, sentence-case action labels) rather than an exotic face we can't ship offline.

Copy principles (applied in implementation): active-voice controls ("Add story", not "Submit"), the same verb every time ("Add" → toast "Story added"; "View" → "Viewed"), expiry said plainly ("Expires in 17h 42m"), empty state inviting the add action.

*Anti-default check:* not near-black + acid accent (stage black is confined to the viewer for photos, rings are amber, not green), not cream + serif + terracotta (paper is a warm shell, text is system sans, accent is gold), no newspaper columns or 01/02/03 numbering. Single risk carried in one place: the living ring.

## Risks / Trade-offs

- **`localStorage` quota (~5MB)** → Mitigation: downscale to 1080×1920 + JPEG(0.85) before storing; a quota-exceeded write is caught and surfaced as an error toast explaining storage is full.
- **Base64 inflates binary by ~33%** → Mitigation: accept in exchange for zero-backend; JPEG resize keeps typical payloads well under quota (a handful of stories).
- **JPEG strips alpha** → Mitigation: documented trade-off; acceptable for photo content (transparent PNGs render on the paper fill).
- **Live ring drain loop costs CPU** → Mitigation: advance via a single `requestAnimationFrame` only while the page is visible; discrete steps under `prefers-reduced-motion`.
- **Multiple tabs: another tab may delete a story this tab still shows** → Mitigation: re-prune on `visibilitychange`/`focus` and on every interval tick.
- **System-font differences across platforms** → Mitigation: use grouped platform stacks (mono stack + sans stack), which degrade gracefully.

## Migration Plan

Greenfield — no prior data to migrate. Deploy is the initial build. Rollback: clear the `stories:v1` key; the app recreates empty state on next load.

## Open Questions

None — remaining unknowns (exact ring animation cadence, thumbnail pixel size per breakpoint) are implementation details that cannot change the specs, approach, or task breakdown.