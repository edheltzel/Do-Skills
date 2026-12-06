---
title: "do-git-worktree: parallel worktrees per branch"
description: "In Claude Code, Codex, or Cursor, add a linked worktree at .worktrees/<name>, one branch each. Shared files stay in the main checkout."
sidebar:
  label: "Git worktree management"
---

# Git worktree management

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-git-worktree
```

```bash
npx skills update do-git-worktree
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/workflow/do-git-worktree)

## What it does

When you ask for a worktree, a separate workspace, or parallel branches, this
skill creates a linked git worktree inside the main checkout, at
`.worktrees/<name>` (the branch name with `/` turned into `-`), one branch per
worktree. `.worktrees/` is ignored through the repo's local exclude file. Repo-level files such as
`todo.txt` and handoffs stay in the main checkout.

## Example

```
/do-git-worktree set up a parallel worktree for the checkout tax hotfix
```

## When to reach for it

Type `/do-git-worktree`, or the agent reaches for it when you ask for a worktree or
want to work a second branch in parallel: a review, a hotfix, a long-running
feature.

## Operations

- **Create**: `git worktree add -b <branch> .worktrees/<name>` (drop `-b` for an
  existing branch). The agent prints the new path so you can open a session there.
- **Remove**: `git worktree remove .worktrees/<name>`. A worktree with uncommitted
  changes is named to you before any `--force`.
- **List**: `git worktree list`.
- **Prune**: `git worktree prune` clears records of deleted worktree folders.

## Naming and placement

The folder name is the branch name with `/` replaced by `-`, so `feat/login` lives at `.worktrees/feat-login`. If you give only a branch name, the skill treats it as a create.

Every command runs from the main checkout, the clone itself. Before it creates a worktree, the skill adds `.worktrees/` to the repo's local exclude file (`info/exclude` in the git directory). It never edits the project `.gitignore`, so the ignore rule is not committed for everyone else.

Repo-level files stay in the main checkout and never move into a linked worktree: `todo.txt`, `done.txt`, and handoffs.

## It's working if

- `git worktree list` shows the new path under `.worktrees/`.
- `git status` in the main checkout does not list `.worktrees/` as untracked.
- Nothing is force-removed until you have seen its uncommitted changes and agreed.

## Where it fits

A reach-for-it-anytime standalone for parallel branches. For dependent pull requests that build on each other, use [gh-stack](./gh-stack.md) instead.
It pairs with the other Git workflow skills:
[git-safe-pr-workflow](./git-safe-pr-workflow.md) governs how a branch syncs
and merges once you're working in it, and
[git-pr-review-triage](./git-pr-review-triage.md) handles the review comments
that come back on its PR.
