---
title: "do-pr-description: fixed-shape PR descriptions"
description: "Write each pull or merge request body as a two-sentence TL;DR, before/after screenshots when the UI changed, and one row per changed file."
sidebar:
  label: "PR description"
---

# PR description

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-pr-description
```

```bash
npx skills update do-pr-description
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/workflow/do-pr-description)

## What it does

`do-pr-description` writes every PR body in the same three parts: a two-sentence TL;DR, a before/after screenshot table when anything visual changed, and a Files table with one short verb clause per changed file. Nothing else goes in the body.

It lists every changed file, unlike most PR skills, and it overrides their body rules when they call it. A bundled checker rejects a body that drifts from the shape, misses a changed file, or skips screenshots on a UI diff.

## When to reach for it

Ask for a PR description to get a draft without posting. Ask to create the PR or update its body to publish. [Commit](./commit.md) calls this skill for single-branch PRs, and [Stack](./gh-stack.md) calls it for new stacked drafts.

Reach for this when a PR body needs writing or rewriting. For the commit and push, use [commit](./commit.md). For review comments on an open PR, use [git-pr-review-triage](./git-pr-review-triage.md).

## The body

```markdown
## TL;DR
Clicking Copy swapped the button text, so the button changed width. Copy now keeps its width and announces the result.

## Screenshots
| Screen / state | Before | After |
| --- | --- | --- |
| Install command, after Copy | ![Before: …](…) | ![After: …](…) |

## Files
| File | What changed |
| --- | --- |
| `site/src/components/landing/Cmd.astro` | stacks Copy and Copied labels beside a live status |
```

Screenshots come from a worktree at the merge base and from the branch, with the same viewport, theme, data and crop. Images are uploaded through the forge, never committed to the feature branch, and each upload gets a fresh URL so a reviewer never sees a stale cached copy.

## Where it fits

It works on GitHub, GitLab and Bitbucket, detected from the remote. It never replaces a body a person wrote without asking: bodies it writes end with a hidden marker, and deleting that marker keeps agents out. If a screenshot comment already exists on the PR, it updates that comment instead of adding another.
