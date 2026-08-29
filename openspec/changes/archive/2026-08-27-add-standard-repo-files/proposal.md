## Why

The repo currently ships only application source and OpenSpec metadata — no README, license, or `.gitignore` — so it is not ready to be published or picked up by someone who did not build it. Standard repository files make the project self-describing: reusable, correctly ignored when versioned, and legally licensed.

## What Changes

- Add `README.md` documenting what the app is (24-hour ephemeral photo stories), how to run/build it (`npm install`, `npm run dev`, `npm run build`, `npm run preview`), the features, and the storage/offline model (`localStorage`, 24h expiry, client-side only).
- Add `.gitignore` covering Node/Vite produce and editor noise: `node_modules/`, `dist/`, `.DS_Store`, editor directories, `.env*`, log files, and the `*.local` variant of lock files.
- Add `LICENSE` (MIT, with a boilerplate `Copyright (c) 2026 stories-feature contributors` holder line).
- Add `.editorconfig` for consistent indentation, EOL, and trailing-newline conventions across editors.
- Add `.gitattributes` marking common files with binary/text attributes and consistent line endings.

## Capabilities

### New Capabilities
<!-- None - pure documentation and tooling. -->

### Modified Capabilities
<!-- None - no spec-level behavior changes. This change is declared skip_specs: true in .openspec.yaml. -->

## Impact

- Purely additive, non-runtime files at the repo root; no application, build, or dependency behavior changes.
- The repo is not currently a git repository; these files prepare it for version control.
- Assumption recorded: the `LICENSE` uses the MIT license with a shared-copyright holder line. If a specific owner or license is desired, update `LICENSE` in the implementation step.