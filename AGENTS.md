# Do-Skills

Read CONTRIBUTING.md and .agents/writing-docs.md before changing skills or their docs. Regenerate catalogs with `bash scripts/update-readme.sh`; do not hand-edit generated README tables. To add, change, rename or delete a skill, follow [Managing skills](./CONTRIBUTING.md#managing-skills), including its layout rules.

## Frontend platform guidance

The vendored `modern-web-guidance` skill owns browser-platform advice. Its SOURCE.md records the reviewed upstream commit, exact npm version and update procedure. Keep those pins and the local content hash consistent when updating it. Existing frontend skills continue to own design and framework workflows. Do not add whole-codebase legacy scans to changed-file cleanup or routine UI review.

## Git workflow

Route Git and PR requests with the table in `skills/global/workflow/do-commit/SKILL.md`. Keep public workflow docs aligned when a route changes.

Use `do-pr-description` to write PR bodies. Verify screenshots on the posted PR when a change affects the rendered site, including new public docs pages.

## Website verification

Canonical public pages live in docs/. When a skill is renamed or retired, update all public cross-links and preserve its old website URL with a redirect. The site reads committed HEAD, so commit docs before building. Preserve Markdown/MDX download URLs as well as HTML URLs, then run `npm run check:links` and `npm run check:platform-migration` after the build.

The landing page uses `design/patterns/astro/` and the shared stylesheet from `design/patterns/`. Keep `patterns.css` unchanged. Set skin values in `tokens.css`, document them in `DESIGN.md` and check `design/index.html` alongside the homepage.

The homepage assembly line lives in `site/figures/factory/`. Run `node site/figures/factory/build.mjs --audit` from the root to regenerate `factory.svg` and `factory-live.mjs`. Check `/#assembly-line` at 390px and desktop widths, including manual steps with reduced motion. Sound effects in `site/figures/factory/sound.mjs` are opt-in. Trigger machine cues from the animation state, not a separate timer. With the dev server running, use `node site/scripts/check-factory.mjs` to check mute, recovery after an interruption, skill group buttons and Escape.

## Browser Support

For this repository’s documentation website, target Baseline Widely available features. Use newer features only as progressive enhancements with a usable fallback across Chrome, Edge, Firefox and Safari, including mobile Safari. Verify compatibility against current official browser documentation; a pinned guide is a snapshot, not live support data.

This policy does not choose browser targets for projects consuming these skills. Record those projects’ actual requirements in their own AGENTS.md under Browser Support.

## PR watcher verification

Run `python3 skills/global/workflow/do-git-pr-babysit/scripts/test_pr_wait.py` after changing Pullfrog readiness. Cover missing results, current-head change requests, and the opt-out before shipping.
