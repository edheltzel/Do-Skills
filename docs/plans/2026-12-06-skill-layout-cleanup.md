# Skill layout and install cleanup

Date: 2026-12-06
Status: built on `chore/skill-layout`, approved by Ed 2026-12-29 with the default decisions
Overview for humans: [2026-12-06-skill-layout-cleanup-overview.md](./2026-12-06-skill-layout-cleanup-overview.md)
Sources: the layout audit in this tab, and the install UX feedback from the "bobby" tab (7 points, CLI flags checked against `npx skills --help` on 2026-12-06).

## Goal

A person opening any folder under `skills/` can predict what is in it, a person installing from the docs gets a full, working set with one command and no pickers, and a new maintainer can add, edit, improve, update, rename, or delete a `do-` skill by following one written workflow.

No new scripts. The workflow uses tools that already exist: the skills CLI (`npx skills`), `gap`, the repo's existing `scripts/update-readme.sh`, and the `do-skill-craft`, `do-skill-drift`, and `do-commit` skills.

## Target layout rules

Every skill folder `skills/<scope>/<group>/<skill>/`:

- Top level holds only: `SKILL.md`, `LICENSE*`, `NOTICE*`, `SOURCE.md`, `icon.svg`.
- Subfolders come from one lowercase set: `references/`, `scripts/`, `assets/`, `templates/`, `workflows/`, `tools/`, `agents/`, `evals/`, `examples/`. Any other name fails the check.
- Every skill copied from elsewhere has its own `LICENSE` (or `NOTICE`) and a `SOURCE.md` with upstream URL, reviewed commit (or "unknown, imported in <sha>"), and local changes.
- Every `references/**/SKILL.md` sub-skill is linked from some file in its skill. An unlinked one fails the check.
- Every folder at skill depth has a `SKILL.md`.
- Scope and group folders keep their generated README. Skill folders have none.

## Decisions to confirm (defaults in bold)

| # | Question | Default |
|---|---|---|
| D1 | Lowercase file names too, not just folders? | **Folders only.** Copied skills keep upstream file names so updates stay easy; original skills use lowercase-kebab for new files. |
| D2 | Unlinked sub-skills (16 folders) | **Per folder: link it from the parent's routing table if it adds something; delete it if a linked sibling already covers it.** |
| D3 | Shared frontend fallback file | **Move `skills/project/frontend/references/` to `shared/frontend/` at the repo root.** |
| D4 | Two "Personal" groups | **Move `do-recipe-diagrams` to `global/personal` and remove `project/personal`.** It needs no stack. |
| D5 | do-illo's README.md | **Move to `references/developer.md`** and link it from SKILL.md. |
| D6 | "Start small" install path | **Drop it.** Lead with the full global install. |
| D7 | How the layout rules are enforced | **Written rules in CONTRIBUTING.md, checked by `/do-skill-craft review`.** No new check script. The one-time checks in Phase 8 run as plain commands. |

## Phases

Work in a worktree: `.worktrees/layout-cleanup`, branch `chore/skill-layout`. One commit per phase.

### Phase 0: before-list

No new script (D7). Record the audit findings as a checklist at the end of this plan, produced with `git ls-files skills` and a text search in the working session, not a committed tool.

Verify: the before-list names all of: do-gtm, do-perf (`reference/`), do-make-motion (`template/`), 5 `Workflows/`, 2 `Tools/`, do-design-system-boss (`playbooks/`), loose docs in do-redteam / do-teach-me / do-create-cli, do-illo README, `frontend/references` without SKILL.md, 16 unlinked sub-skills, 9 uber-* without LICENSE, vendored skills without SOURCE.md.

### Phase 1: folder names

| Skill | From | To |
|---|---|---|
| project/marketing/do-gtm | reference/ | references/ |
| project/tooling/do-perf | reference/ | references/ |
| project/design/do-make-motion | template/ | templates/ |
| global/content/do-art, global/core/do-first-principles, global/core/do-redteam, global/operations/do-bitter-pill, project/tooling/do-create-cli | Workflows/ | workflows/ |
| global/content/do-art, global/workflow/do-gh-pm | Tools/ | tools/ |
| project/frontend/do-design-system-boss | playbooks/ | references/playbooks/ |

- Case-only renames on macOS: `git mv X X.tmp && git mv X.tmp x`.
- Rewrite every path mention, found by grep over `skills/`, `docs/`, `scripts/`, `README.md`. Known hot spots: do-art SKILL.md (~47 mentions) and its Workflows/Tools files, do-gh-pm SKILL.md, references and `Tools/Scaffold.test.ts`, do-create-cli SKILL.md, do-gtm SKILL.md, docs pages art.md, gh-pm.md, make-motion.md, design-system-boss.md, create-cli.md, perf.md.
- Run do-gh-pm's own test (`tools/Scaffold.test.ts`) after the move.

### Phase 2: loose docs into references/

- do-redteam: `Integration.md`, `Philosophy.md` -> `references/`.
- do-teach-me: four `*-FORMAT.md` -> `references/`.
- do-create-cli: `FrameworkComparison.md`, `Patterns.md`, `TypescriptPatterns.md` -> `references/`.
- do-illo: `README.md` -> `references/developer.md` (D5).
- Update links in each SKILL.md and in their docs pages.

### Phase 3: shared frontend file (D3)

- `git mv skills/project/frontend/references shared/frontend`.
- Update `scripts/update-readme.sh` (visual_source path and the generated header), the GitHub URL inside `visual-system.md`, `README.md:180`, `docs/project/frontend/landing-page.md`, `docs/project/frontend/redesign.md`.
- Regenerate; the copies in do-landing-page and do-redesign must change only in their header line.

### Phase 4: licenses and provenance

- Copy `skills/project/marketing/LICENSE` into each of the 9 `uber-*` skills. Keep the group copy.
- Add `SOURCE.md` to each copied skill that lacks one (uber-* x9, do-illo, every skill folder with a LICENSE from upstream, and anatomy if it is copied). Take the upstream URL from the LICENSE, group README credit line, or the import commit (`git log --diff-filter=A`). Never invent a commit: write "unknown, imported in <sha>" when it is not recorded.
- Update CONTRIBUTING.md: every copied skill carries its own LICENSE and SOURCE.md.

### Phase 5: unlinked sub-skills (D2)

Folders: do-backend `go/go-architect`, `go/go-concurrency-web`, `go/go-data-persistence`, `go/go-middleware`, `go/go-web-expert`, `go/review-tui`, `rust/rust-project-setup`; do-review-frontend `ai-elements`, `dagre-react-flow`, `react-flow`, `react-flow-advanced`, `react-flow-architecture`, `react-flow-implementation`, `react-router-v7`, `shadcn-ui`; do-review-ios `ios-animation-design`.

For each: compare with its linked siblings (for example `shadcn-ui` vs `shadcn-code-review`, `react-router-v7` vs `react-router-code-review`). Overlap -> delete with `trash`. Unique -> add a row to the parent's routing table. Record each call in the commit body.

### Phase 6: one Personal group (D4)

- `git mv skills/project/personal/do-recipe-diagrams skills/global/personal/`, remove `skills/project/personal/`.
- Update `UNPROMOTED` and the group lists in `scripts/update-readme.sh`, `skills.sh.json`, CONTRIBUTING.md (drop the "personal exists in both scopes" line), `docs/global/start/install.md` group list, README.
- No docs page moves (personal is unpromoted), so no website redirect is needed.

### Phase 7: install docs (bobby points 1-5, 7)

- `scripts/update-readme.sh`: every generated install line gets `-y` (`npx skills add <url> -g -y` for global, `npx skills add <url> -y` for project). Each group README gains a preview line (`npx skills add <url> --list`) and, for project groups, a "pairs with" line from a `PAIRS` map in the script (frontend: typescript; confirm the other pairs while editing).
- `docs/global/start/install.md`: lead with the full global install; remove "Start small"; add a table of groups with one install line each; add the `--list` preview; replace per-skill update/remove with `npx skills update -g -y`, `npx skills update --discover` (new skills in an installed group), and `npx skills remove <skill>`.
- `README.md` quickstart: same changes; drop the single-skill first step.
- Re-check every flag against `npx skills --help` before writing it.

### Phase 8: skill lifecycle workflow

Write the maintainer workflow where a human looks for it. No scripts; every step is an existing command or skill.

- `CONTRIBUTING.md`: replace "Creating a Skill" with "Managing skills", holding the layout rules (above) and the six workflows below.
- `README.md` "New here?": one line, "Maintaining or adding skills? See [CONTRIBUTING](./CONTRIBUTING.md#managing-skills)."
- `AGENTS.md`: one line pointing agents at the same section.
- `docs/global/start/install.md`: consumer side only (update, discover, remove); link to CONTRIBUTING for authors.

Draft content for the CONTRIBUTING section:

**Names.** Original skills: `do-<verb-or-topic>`, lowercase kebab, same string for the folder and `name:`. Copied skills keep their upstream name and get LICENSE + SOURCE.md.

**Add a skill**
1. Pick scope and group (rules above).
2. `cd skills/<scope>/<group> && npx skills init do-<name>` creates `do-<name>/SKILL.md` with the right `name:`.
3. Write it with `/do-skill-craft` (write mode; distill mode when the source is an article, repo, or doc).
4. Add the name to `gap-utility.toml` and to its group in `skills.sh.json`.
5. `bash scripts/update-readme.sh`; if the group is promoted, add its docs page per `.agents/writing-docs.md`.
6. Try it: `npx skills add ./skills/<scope>/<group> --list` shows it; `npx skills use ./skills/<scope>/<group>/do-<name>@do-<name>` or `gap add ./skills/<scope>/<group>/do-<name>` loads it without publishing.
7. `/do-skill-craft review`, then `/do-commit cpp`.

**Edit a skill** (wording, a bug in its steps): change the files, keep the layout rules, run `bash scripts/update-readme.sh` if `description` changed, re-sync its docs page if behaviour changed, `/do-commit`.

**Improve a skill** (it misfires, triggers wrongly, or misses a case): `/do-skill-craft` write mode on that skill, starting from the failing session; then the Edit steps.

**Update installed copies** (after a change merges): `gap update do-skills` then `gap sync`; or `npx skills update -g -y`, plus `--discover` for new skills in an installed group. If `gap status` shows drift, run `/do-skill-drift`. Never `gap pin`.

**Rename a skill**: `git mv`, change `name:`, update `gap-utility.toml`, `skills.sh.json`, cross-links, and move its docs page; add the old URL to `site/public/_redirects`; regenerate; run the site checks.

**Delete a skill**: `trash skills/<scope>/<group>/do-<name>`, remove it from `gap-utility.toml` and `skills.sh.json`, delete its docs page, add a redirect to its nearest replacement in `site/public/_redirects`, fix cross-links, regenerate. Users remove their copy with `npx skills remove do-<name> -g` or `gap sync`.

Verify: every command in the section runs as written against this repo (init in a temp folder, `--list`, `use`, `gap add` of a local folder, `gap status`), and a reader who has only the README reaches the section in one click.

### Phase 9: verify and publish

1. Re-run the Phase 0 listing; every before-list item is gone.
2. `bash scripts/update-readme.sh` twice; second run leaves no diff.
3. Markdown link check over `skills/` and `docs/` (every relative link resolves).
4. `npx skills add . --list`: 87 skills, same names as before.
5. Real install into a temp HOME: `HOME=$(mktemp -d) npx skills add <worktree>/skills/global -g -y -a claude-code`, then confirm do-art, do-gh-pm, do-redteam load their moved files by path.
6. Commit docs, then from `site/`: `npm run build`, `npm run check:links`, `npm run check:platform-migration`.
7. Update `gap-utility.toml` only if a skill name changed (none planned).
8. Update AGENTS.md / CONTRIBUTING.md with the layout rules and the check.

## Risks

- Other tabs are editing `docs/` pages in `.worktrees/site-seo` (art.md, illo.md and others). Message the owning tab before touching the same pages; rebase after their merge.
- Case-only renames can be lost on a case-insensitive filesystem; check `git ls-files` after each.
- Already-installed users keep old paths until they update; no published website URL changes, only GitHub file URLs inside skills.

## todo.txt

- Phase 0-9 above are tracked as one task each in `todo.txt` with `+doskills id:layout-<n>` and `dep:` on the previous phase where order matters.

## Result (2026-12-29)

Phase 6 had already landed in `df371e4`. The rest follows the defaults, with these differences:

- D6 and Phase 7: "Start small" stays. PR #98 added it on purpose after this plan was written. The other install changes were made.
- Phase 1: `kit/` in `anatomy` and `template/` in `do-new-mac-app` keep their upstream names, because their scripts and update steps depend on them. CONTRIBUTING.md records the exception.
- Phase 2: `do-pr-description/template.md`, added after the plan, moved into `references/` too.
- Phase 4: `do-gtm` and `do-perf` also got the upstream MIT license they lacked. `do-astro` has a SOURCE.md but no license text, because its upstream repository has none.
- Phase 5: 14 guides linked, 3 deleted (`review-tui`, `react-flow-implementation`, `shadcn-ui`).
- Phase 7: the docs say to run a group's install command again for new skills, not `--discover`, which scans the whole repository.
- Phase 8: `npx skills use <local folder>@<name>` does not work, so CONTRIBUTING.md uses `--skill <name>`.
