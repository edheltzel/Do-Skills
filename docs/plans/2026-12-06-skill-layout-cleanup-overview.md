# Skill layout cleanup: overview

Full plan: [2026-12-06-skill-layout-cleanup.md](./2026-12-06-skill-layout-cleanup.md)

## What changes

| Problem | Fix |
|---|---|
| Same folder, different names (`reference`/`references`, `template`/`templates`, `Workflows`, `Tools`, `playbooks`) | One lowercase set of names |
| Extra docs loose next to SKILL.md (3 skills + do-illo README) | Move into `references/` |
| `frontend/references` looks like a skill but isn't | Move to `shared/frontend/` |
| 16 bundled sub-skills nothing links to | Link the useful ones, delete duplicates |
| 9 marketing skills install without a license; most copied skills have no SOURCE.md | Add both |
| Two "Personal" groups | Move recipe diagrams to global, drop project/personal |
| Install lines open pickers; docs push single-skill installs | `-y` everywhere, group table, `--list` preview, bulk update |
| No written way to add, edit, improve, update, rename or delete a `do-` skill | "Managing skills" in CONTRIBUTING.md, linked from README and AGENTS.md, using only `npx skills`, `gap` and existing skills |
| Nothing stops it drifting back | Rules in CONTRIBUTING.md, checked by `/do-skill-craft review` (no new script) |

## Order

```
0 before-list ─► 1 folder names ─► 2 loose docs ─► 3 shared file ─► 4 licenses
                                                            │
  9 verify ◄─ 8 lifecycle doc ◄─ 7 install docs ◄─ 6 Personal ◄─ 5 sub-skills
```

## Your calls

1. Rename folders only, not files? (yes)
2. Sub-skills: link useful, delete duplicates? (yes)
3. Shared file to `shared/frontend/`? (yes)
4. Merge the two Personal groups into global? (yes)
5. do-illo README to `references/developer.md`? (yes)
6. Drop the "start small" install? (yes)
7. No new check script; rules enforced by docs and skill review? (yes)
