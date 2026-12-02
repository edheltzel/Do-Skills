# Do-Skills

Read CONTRIBUTING.md and .agents/writing-docs.md before changing skills or their docs. Regenerate catalogs with `bash scripts/update-readme.sh`; do not hand-edit generated README tables.

## Frontend platform guidance

The vendored `modern-web-guidance` skill owns browser-platform advice. Its SOURCE.md records the reviewed upstream commit, exact npm version and update procedure. Keep those pins and the local content hash consistent when updating it. Existing frontend skills continue to own design and framework workflows. Do not add whole-codebase legacy scans to changed-file cleanup or routine UI review.

## Website verification

Canonical public pages live in docs/. When a skill is renamed or retired, update all public cross-links and preserve its old website URL with a redirect. Use `DOCS_WORKTREE=1` for local dev, typecheck and build to verify uncommitted docs, then run the built-site link check. Default production builds must continue to read committed HEAD. Preserve Markdown/MDX download URLs as well as HTML URLs, and run `npm run check:platform-migration` after either build mode to verify the migration.

## Browser Support

For this repository’s documentation website, target Baseline Widely available features. Use newer features only as progressive enhancements with a usable fallback across Chrome, Edge, Firefox and Safari, including mobile Safari. Verify compatibility against current official browser documentation; a pinned guide is a snapshot, not live support data.

This policy does not choose browser targets for projects consuming these skills. Record those projects’ actual requirements in their own AGENTS.md under Browser Support.
