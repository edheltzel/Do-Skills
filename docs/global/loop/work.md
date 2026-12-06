---
title: "do-work: execute a plan one unit at a time"
description: "In Claude Code, execute a named plan or accepted PR feedback, one unit at a time, in the checkout you already have. It does not commit or push."
sidebar:
  label: "Work"
---

# Work

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-work
```

```bash
npx skills update do-work
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/loop/do-work)

## What it does

`do-work` executes a named plan, or the accepted items from a PR feedback file, one unit at a time. It works in the checkout you already have. It does not create a branch, add a worktree, commit, or push.

## Example

```
/do-work docs/plans/email-verification.md
```

## When to reach for it

Type `/do-work`, or the agent reaches for it when a plan is approved (in the [plan](./plan.md) menu, or with Implement or Clear & Implement in Empryo plan mode), triage hands over accepted items, or `do-it` needs the build.

Reach for it when the work is already specified. For an open-ended bug, use [debug](./debug.md). For shaping the work, use [plan](./plan.md). For the commit, use [commit](../workflow/commit.md).

## The unit

A plan unit carries `Change:`, `Files:`, `Done when:`, and `Verify:`. `Files:` lists the only paths it may create or edit. A feedback unit is one `###` item under `## Accepted`; its `Change:` is the work and the item names the file. `Reply:` lines and items under `## Held` are not work.

The skill finishes that unit and runs its check before starting the next. After the last unit it runs [simplify](../core/simplify.md) and [adversarial-review](../core/adversarial-review.md), unless the diff is docs-only or about ten lines of mechanical change. A diff under about 30 changed lines (added plus deleted) gets one adversarial review round and skips simplify. The count is `git diff --numstat` plus untracked text files in the same scope, counted with `git diff --numstat --no-index` against `/dev/null` so an unterminated last line counts and the index stays untouched. It applies the findings you accept, re-runs the checks, and then offers a local commit.

Before it can count as done, a diff that touches UI gets a real-browser check through [ui-review](../../project/frontend/ui-review.md). UI means a changed file a person sees rendered: markup, style, or view code, or a file under `components`, `pages`, `views`, or `templates`. The skill reads the diff's paths to decide. A blocking finding stops the run. [behavioral-testing](../core/behavioral-testing.md) writes tests; it is not this check. The check runs again after a later simplify or review fix that can change what a reviewed screen renders, including a hook or helper a UI file imports. A fix that leaves that behavior unchanged keeps the earlier result.

`do-it` can start this skill with `mode:return-to-caller`. That run skips the menu and returns `done`, `blocked`, or `needs-human` plus the artifact path.

## It's working if

- Each unit's check passed before the next unit started.
- The checkout gained no branch and no push.
- Simplify and review ran, the small-diff lane was named, or the skip was named.
- A UI diff was checked in a real browser, or the missing tool was named.
- The next offer is a local commit, not a push.

## Where it fits

This is the Build stage. It follows [plan](./plan.md) and precedes [commit](../workflow/commit.md). [debug](./debug.md) hands it a fix that grew into a feature. [git-pr-review-triage](../workflow/git-pr-review-triage.md) hands it the accepted list. `do-it` calls it and takes the result without the menu.
