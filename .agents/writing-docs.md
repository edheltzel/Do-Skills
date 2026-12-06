# Writing docs pages

Every skill in a **promoted** group has a human-facing **docs page** at
`docs/<scope>/<group>/<base-slug>.md`, mirroring `skills/<scope>/<group>/`.
`<base-slug>` is the skill's directory name **without** its `do-` prefix.
Groups excluded from promotion are defined by `UNPROMOTED` in
[`scripts/update-readme.sh`](../scripts/update-readme.sh); they ship no docs page.

The page is not the skill and not a copy of `SKILL.md`. Its job is to orient one
reader around one skill: what it does, when to reach for it, and where it sits
among the others. Together the pages are a distributed map of the collection.

Act whenever a promoted skill is added, renamed, moved, or has its behaviour changed: create or re-sync its docs page. After a frontmatter `name` or `description` change, also regenerate `README.md` with `bash scripts/update-readme.sh`. A rename moves the file; a skill moving between groups or scopes moves its docs file to the matching folder. A skill moving into a non-promoted group loses its page; one moving into a promoted group gains one.

## Repo conventions

Pages are read on GitHub and published by the [site build](../site/README.md).
Keep the canonical Markdown suitable for both:

- **Keep an H1** with the skill's title (GitHub renders it as the page heading).
- **Links are repo-relative.** Within a group, link `./<name>.md`. To another
  group in the same scope, `../<group>/<name>.md`. To the other scope,
  `../../<scope>/<group>/<name>.md`. Link the skill's own source as the GitHub
  tree URL (below). A relative link that resolves on GitHub is correct. After a rename or retirement,
  update sibling and cross-group links and preserve published URLs with a website
  redirect. The site build reads committed HEAD; commit, then run
  `npm run build` and `npm run check:links` from `site/`.
- The **docs path is organisation only** — it mirrors the skill folder, but the
  page is about the skill, not the folder.

The `--skill=` value and the `[Source]` URL use the skill's full **directory
name**, including a `do-` prefix when it has one; the docs **filename** drops
that prefix (e.g. dir `do-git-worktree` → file `git-worktree.md`,
`--skill=do-git-worktree`, Source `.../skills/global/workflow/do-git-worktree`).

For `modern-web-guidance`, the Source button links to the original Google Developer documentation at `https://developer.chrome.com/docs/modern-web-guidance`. Keep the vendored source and provenance links separate.

## Page template

Every page opens with frontmatter. `title` is at most 48 characters, starts with the skill's directory name, and names the job in the words people search for. `description` is 120 to 155 characters and unique across the site. `sidebar.label` repeats the H1, and both use sentence case: capitalize the first word and proper nouns only ("PR review", "TypeScript coding standards"). The site shows `title` as the page heading and drops the Markdown H1.

Fill the template below. The **fixed frame** (Quickstart, Source link,
`## What it does`, `## When to reach for it`, `## Where it fits`) appears on
every page. The **adaptable middle** — `## Prerequisites` and the free-form
substance sections — carries only what this skill earns; delete the rest.

<page-template>

---
title: "<dir-name>: <the job, in the words a searcher types>"
description: "<120 to 155 characters: what the skill does and when to use it, unique to this page>"
sidebar:
  label: "<Skill title>"
---

# <Skill title>

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=<dir-name>
```

```bash
npx skills update <dir-name>
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/<scope>/<group>/<dir-name>)

## What it does

One or two plain-language paragraphs. Lead with the skill's one-sentence job,
then state the **defining constraint** — the single fact that makes this skill
behave differently from the obvious default. Write it as a plain declarative
sentence, never a labelled aside ("The key thing:"). This line is the most
valuable on the page; never omit it.

## When to reach for it

How and when you reach for the skill — two beats:

- **Invocation mode.** Whether you type it or the agent fires it. User-invoked:
  "You invoke this by typing `/<dir-name>` — the agent won't reach for it on its
  own." Model-invoked: "Type `/<dir-name>`, or the agent reaches for it
  automatically when a task fits." Use the full directory name, including a
  `do-` prefix when it has one.
- **Trigger boundary.** "Reach for this when …". Where it's confusable with a
  sibling, add the other half — "for <X> instead, use
  [<sibling>](../<group>/<sibling>.md)."

## Prerequisites

Optional — include only when the skill needs something in place: a workspace it
writes into, prior setup, or repo-specific tooling. A stateless skill that runs
anywhere has none — drop the section.

## <free-form middle>

One to three short sections, in the skill's *own vocabulary*, that make it
click — the loop it runs, the artifact it produces, the anti-pattern it kills.
No prescribed heading; the skills are too heterogeneous for one.

The single non-negotiable: **surface the skill's leading word / defining idea**
(surgical change, deep module, red-green, derived state). The reader learns what
the skill *is* and the word they'll later think with to reach for it.

## It's working if

Optional. A few checkable signals that the skill is doing its job — what you
should see when it fires. Omit when the signals are vague.

## Where it fits

Always present. Situate the skill among the others in a sentence or two — a
standalone you reach for anytime, a run-once setup, periodic maintenance, or a
step that feeds another skill. Link related skills with the relative paths above.

</page-template>
