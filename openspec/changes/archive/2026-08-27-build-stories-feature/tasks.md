## 1. Project Scaffolding

- [x] 1.1 Initialize a Vite + TypeScript project in the repo root with `npm` scripts (`dev`, `build`, `preview`) and a clean `src/` layout
- [x] 1.2 Define the `Story` type (`id`, `dataUrl`, `createdAt`, `viewed`) and a `STORAGE_KEY` constant in a shared types module

## 2. Storage Layer

- [x] 2.1 Implement `loadStories()` / `saveStories()` reading and writing the `stories:v1` JSON document in `localStorage`, with a safe parse fallback when the key is missing or corrupt
- [x] 2.2 Implement `isExpired(story)` as `createdAt + 86_400_000 < Date.now()`
- [x] 2.3 Implement `pruneExpired(stories)` that drops expired stories and returns the surviving list
- [x] 2.4 Wrap `saveStories` writes so a `QuotaExceededError` surfaces as a typed error the UI can turn into a "storage full" message

## 3. Image Upload Pipeline

- [x] 3.1 Wire the "+" button to a hidden file input accepting `image/*`
- [x] 3.2 Reject non-image selections with an inline error message
- [x] 3.3 Implement `processImage(file)`: read via `FileReader`, decode as `<img>`, scale on a canvas to fit within 1080×1920 preserving aspect ratio, and encode as JPEG at 0.85 quality
- [x] 3.4 Add the encoded story with a fresh `createdAt` and `viewed: false`, save, and re-render the rail

## 4. Stories Rail

- [x] 4.1 Render the horizontal, snap-scrolling rail with one circular thumbnail per story in upload order and the "+" add button at the end
- [x] 4.2 Implement the draining ring: an arc whose length and hue (amber → greige) reflect each story's remaining life, updated via a single visibility-aware `requestAnimationFrame`
- [x] 4.3 Distinguish viewed stories with a dimmed ring/border vs. the fresh amber ring
- [x] 4.4 Render the empty state (only the "+" ring plus an invitation to add a story) when there are no stories
- [x] 4.5 Make the rail responsive (`clamp()` sizing, touch-friendly tap targets, works on narrow screens)

## 5. Full-Screen Viewer

- [x] 5.1 Open the viewer on thumbnail click, displaying the story image centered on the stage with a close control
- [x] 5.2 Add prev/next controls plus a hairline progress bar and a live mono countdown ("Expires in 17h 42m") per story
- [x] 5.3 Support navigation via arrow keys and Escape to close
- [x] 5.4 Support swipe navigation via pointer events (horizontal delta past threshold changes story)
- [x] 5.5 Mark the story viewed when advanced past, close on advancing past the last story, and mirror viewed state back to the rail

## 6. Expiry Lifecycle

- [x] 6.1 Prune expired stories on initial load before first render
- [x] 6.2 Run a 60-second expiry interval while the page is open, re-rendering and closing the viewer for stories that expire mid-view
- [x] 6.3 Re-prune on `visibilitychange`/`focus` so multiple tabs stay consistent

## 7. Styling & Accessibility

- [x] 7.1 Implement the token palette, type stacks, and layout from design.md as CSS custom properties in a single stylesheet (BEM-ish class names)
- [x] 7.2 Honor `prefers-reduced-motion` (rings advance in discrete steps, no excessive animation)
- [x] 7.3 Add visible `:focus-visible` outlines on controls and keep keyboard navigation fully usable
- [x] 7.4 Add error/toast messaging for upload failures and storage-full cases, plus the "Story added" confirmation

## 8. Verification

- [x] 8.1 Manually verify the full loop in a browser: add → see in rail → open → swipe/keys → advance past last closes → ring drains → story expires after simulated age
- [x] 8.2 Verify responsive behavior at mobile and desktop widths, including offline (devtools network off)
- [x] 8.3 Run TypeScript typecheck and the production build without errors