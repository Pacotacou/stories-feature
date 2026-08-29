## Context

The repo has application source and OpenSpec metadata but no standard repository files (see proposal.md — Why). This change is a pure tooling/documentation addition: five non-runtime files at the repo root that carry no behavior change, as declared by `skip_specs: true` in `.openspec.yaml`.

## Goals / Non-Goals

**Goals:**
- Make the repo self-describing and ready for version control with the least ceremony: a README, a license, and consistent sharing/editor settings.
- Fix the archive-readiness gap by recording the (deliberately small) design space for this change.

**Non-Goals:**
- No behavior, build, or dependency changes; no CI, issue templates, or contributor tooling.
- No application-level architecture decisions — this change does not touch the app.

## Decisions

**1. Scope is exactly five files.** `README.md`, `LICENSE`, `.gitignore`, `.editorconfig`, `.gitattributes` cover documentation, licensing, ignore rules, and editor/line-ending consistency. *Alternative considered:* adding CI or CONTRIBUTING — rejected, out of scope for a "standard repo files" request.

**2. MIT license with a shared placeholder holder line.** `Copyright (c) 2026 stories-feature contributors` avoids locking in a personal name and is trivially editable. *Alternative considered:* no license — rejected; an unlicensed repo is not reusable.

**3. Line endings normalized via `.gitattributes` (`eol=lf`) with `.editorconfig` mirroring the same conventions** (`utf-8`, LF, final newline, 2-space indentation). *Alternative considered:* leaving editors to defaults — rejected; divergent indentation/line endings cause churn later. Notably, `.opencode/.gitignore` already exists, so the root `.gitignore` is additive, not a move.

**4. None of the design triggers apply.** No cross-cutting change, no new dependency, no security/performance/migration complexity, and no ambiguity that benefits from a technical decision. This document exists to state that explicitly and satisfy a clean archive.

## Risks / Trade-offs

- [License holder line may not match the intended owner] → Mitigation: single line at the top of `LICENSE` and a short "License" section in `README.md` point to it; easy to update before first release.
- [`.editorconfig`/`.gitattributes` conventions fight an existing contributor's tooling] → Mitigation: conventions match the code already in this repo (2-space, LF).

## Migration Plan

No deployment or data migration — additive files only, no runtime impact. Rollback: delete the five files; the app is unaffected.

## Open Questions

None.