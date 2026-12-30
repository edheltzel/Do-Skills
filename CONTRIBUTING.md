# Contributing

Back to the [README](./README.md).

## Managing skills

Each skill lives in its own folder under a scope and a group.

**Names.** Original skills use `do-` plus lowercase words joined by hyphens, the same for the folder and frontmatter `name:`. For copied skills, keep the exact names listed in the catalog.

**Copied skills.** Each one carries its own LICENSE and a SOURCE.md with the upstream URL, the reviewed commit (or "unknown, imported in `<commit>`") and the local changes. The skills CLI installs one skill folder and nothing outside it, so a license in the group folder is not enough.
For `modern-web-guidance`, keep the CLI pinned to the reviewed exact npm version
and update its local content hash in skills-lock.json; see its
[source policy](./skills/project/frontend/modern-web-guidance/SOURCE.md).

```
skills/<scope>/<group>/do-skill-name/SKILL.md
```

The skills CLI only finds skills up to three folders below `skills/`, so do not nest deeper.

Pick the scope first:

- `global/` - useful in any repo, or none: methodology, writing, git and GitHub, agent operations, setup you run before a project has skills
- `project/` - assumes a specific language, framework, platform, or product the project must use

Then choose the group from the [catalog in the README](./README.md#available-skills). Every group is named for what its skills do, not who uses them: there is no `personal` group. Group descriptions live in [`skills.sh.json`](./skills.sh.json).

The `SKILL.md` file contains YAML frontmatter and markdown instructions:

```markdown
---
name: do-skill-name
description: A clear description of what this skill does and when to use it
---

# Skill Name

[Instructions for the agent go here]
```

### Layout rules

- The top level of a skill holds only `SKILL.md`, `LICENSE*`, `NOTICE*`, `SOURCE.md` and `icon.svg`.
- Folders inside it use these lowercase names: `references/`, `scripts/`, `assets/`, `templates/`, `workflows/`, `tools/`, `agents/`, `evals/`, `examples/`.
- A copied skill may keep an upstream folder or file name that its own scripts or update steps depend on. Say so in SOURCE.md. Today that is `kit/` in `anatomy` and `template/` in `do-new-mac-app`.
- Something in the skill links every bundled `references/**/SKILL.md`. Delete a guide that nothing loads.
- Every folder at skill depth has a `SKILL.md`. Files shared by several skills live in `shared/`, and `scripts/update-readme.sh` copies them into each skill.
- Scope and group folders have a generated README. Skill folders have none.

`/do-skill-craft review` checks a change against these rules.

### Add a skill

1. Pick the scope and group, as above.
2. In `skills/<scope>/<group>/`, run `npx skills init do-<name>`. It creates `do-<name>/SKILL.md`.
3. Write it with `/do-skill-craft`: write mode, or distill mode when the source is an article, repo or doc.
4. Add the name to [`gap-utility.toml`](./gap-utility.toml) and to its group in [`skills.sh.json`](./skills.sh.json).
5. Run `bash scripts/update-readme.sh`. If the group has docs pages, add one per [`.agents/writing-docs.md`](./.agents/writing-docs.md).
6. Try it before publishing. `npx skills add ./skills/<scope>/<group> --list` shows it, and `npx skills use ./skills/<scope>/<group>/do-<name> --skill do-<name>` prints the prompt an agent gets.
7. Run `/do-skill-craft review`, then `/do-commit cpp`.

### Edit or improve a skill

1. For a small fix, change the files. When a skill misfires or misses a case, use `/do-skill-craft` write mode and start from the session that failed.
2. Keep the layout rules.
3. If the description changed, run `bash scripts/update-readme.sh`. If the behavior changed, update its docs page.
4. Run `/do-commit`.

### Update installed copies

After a change merges, use the tool that installed the skill:

- GAP: `gap update do-skills`, then `gap sync`. If `gap status` shows drift, run `/do-skill-drift`. Do not use `gap pin`.
- Skills CLI: `npx skills update -g -y`. For skills added to a group since then, run the group's install command again. `--discover` looks at the whole repository, not one group.

### Rename a skill

1. `git mv` the folder and change `name:`.
2. Update `gap-utility.toml`, `skills.sh.json` and every link to it.
3. Move its docs page and add the old URL to `site/public/_redirects`.
4. Run `bash scripts/update-readme.sh`, commit, then run the [site checks](./AGENTS.md#website-verification).

### Delete a skill

1. Move the folder to the trash: `trash skills/<scope>/<group>/do-<name>`.
2. Remove it from `gap-utility.toml` and `skills.sh.json`, and delete its docs page.
3. In `site/public/_redirects`, send the old URL to the nearest replacement. Fix links to it.
4. Run `bash scripts/update-readme.sh`, commit, then run the site checks.

Users remove their own copy with `npx skills remove do-<name> -g` or `gap sync`.
