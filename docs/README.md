# Docs

Human-facing pages for the skills in this repository, one per skill. The tree
mirrors [`skills/`](../skills/): `docs/<scope>/<group>/<slug>.md`. Each page
explains what a skill does, when to reach for it, and where it sits among the
others. It is not a copy of the skill's `SKILL.md`.

Only **promoted** groups have docs pages. See the [writing guide](../.agents/writing-docs.md)
for the promotion rule and the [skill catalog](../README.md#available-skills) for the groups.
Group descriptions live in [`skills.sh.json`](../skills.sh.json).

To add or update a page, follow [`.agents/writing-docs.md`](../.agents/writing-docs.md).
Preview uncommitted pages with `DOCS_WORKTREE=1 npm run dev` from `site/`; see the
[site guide](../site/README.md) for static-build and link checks.

For frontend work, [Modern Web Guidance](./project/frontend/modern-web-guidance.md)
owns browser-platform mechanics and compatibility. Our design-system, framework
and delivery skills keep their own roles.
