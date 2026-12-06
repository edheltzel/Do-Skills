---
title: "do-git-pr-babysit: watch a PR through CI"
description: "Have Codex or Cursor watch your pull request through CI and review until it is ready. It fixes failing checks and never merges without your go."
sidebar:
  label: "PR Babysit"
---

# PR Babysit

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-git-pr-babysit
```

```bash
npx skills update do-git-pr-babysit
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/workflow/do-git-pr-babysit)

## What it does

`do-git-pr-babysit` watches your pull request through CI and review until it is ready to merge. Each tool is opted in on its own. When roborev is opted in it reviews locally first, and the watch starts only after it passes. When only Pullfrog is opted in, the watch starts at the Pullfrog and CI watch. With neither opted in, the watch is CI only. On each wake it reads the PR's real state, fixes failing checks, sends review comments through triage, pushes the fixes through [commit](./commit.md) (which runs roborev again when it is opted in), and watches again.

A wake is news, not a merge decision. It reports ready only after it checks the merge gate itself on the latest head, and it never merges without your go.

## Example

```
/do-git-pr-babysit watch PR 184 for the login retry fix until CI is green and review threads are resolved
```

## When to reach for it

Type `/do-git-pr-babysit`, or the agent reaches for it on its own: [commit](./commit.md) starts it after `cp` or `cpp` when a PR is open, and you can ask it to watch a PR through CI.

Reach for it on your own PR. To review someone else's PR, use [git-pr-review](./git-pr-review.md).

## Prerequisites

The GitHub CLI (`gh`), signed in to the PR's repository. Roborev and Pullfrog are off unless this checkout opted in: `roborev = true` or `pullfrog = true` under `[review]` in your GAP config (`~/.config/gap/gap.toml`) or the repo's `.gap/gap.toml`, or this checkout already runs that tool. The same key set false in the repo's `.gap/gap.toml` turns that tool off for the repo. A workflow file that only declares `workflow_dispatch` is not an opt-in.

## The watch

- **Roborev first, when opted in.** Before the first watch it checks `roborev job wait <head>`. A failed or missing review goes back to `do-commit cp`, which fixes and pushes. Not opted in: skip.
- **Then Pullfrog, when opted in, once per head.** A workflow that only runs on `workflow_dispatch` does not review a push by itself, and a live Pullfrog check or review of the current head is enough to watch even when the workflow has another name. On each new head with no such activity the watch resolves the workflow whose name or path contains `pullfrog`, looks for a run of it for that head, and dispatches it once when none exists. The dispatch passes a prompt, `@pullfrog review this`, naming the PR number, its URL, and the head SHA, plus a run name `Review PR #<n>`, so the run is a review of this head and not an empty dispatch. No workflow and no current-head activity stops and asks you. Ready then waits for Pullfrog's review of this head. `pullfrog-approval` is optional: Pullfrog is done when it reviewed the head and that check passed, or when no such check exists for the head once the `pullfrog` run's own check has finished. The flag is passed again on every restart for the current head. It is not saved, so a restart after the opt-in is removed stops waiting. When Pullfrog is not opted in, including `pullfrog = false` in the repo or your GAP config, every start passes `--ignore-review-bot pullfrog` instead, so a live check, a review of the head, or a saved observation cannot put Pullfrog back in the gate. GitHub-required CI checks stay. A bot that actually posted on a head, including a Greptile or Macroscope summary that names that head, stays waited on for that head. The 10 minutes start the first time that head is required and keep running across a restart. A watch of checks only (`--until green`) is not ended by that limit. If no run has appeared for that head 10 minutes after its dispatch, the watch stops and asks you instead of polling on. When the head moves mid-watch the watcher prints `new head <sha>: pullfrog has no run; dispatch it` at once so the new head can be dispatched before the next watch. A skipped `pullfrog` check is not a run, so the handoff still fires. A review or run of an older head does not count. If Greptile or Macroscope first appears during the watch, ready waits for that bot on this head too.
- **One watcher per PR.** The skill's `scripts/pr-wait` runs as one background job and locks the PR. It never writes its own sleep loop, and a second watcher does not start.
When watching Pullfrog, a successful run alone is not a verdict. A current-head change request blocks readiness even if the approval check is optional. If a successful run leaves no current-head review or passing approval check, or omits a GitHub-required approval check, the watcher waits up to ten minutes for that result and then reports `needs-human`.

- **On a failed check.** It runs `do-debug` and tells flakes from real failures.
- **On review comments,** including Pullfrog's review and threads, it runs [git-pr-review-triage](./git-pr-review-triage.md), then [work](../loop/work.md) for the accepted fixes and `do-commit cp` to push them.
- **On the gate.** It checks required checks, approvals, open threads, branch protection, and base movement. A branch that is behind, conflicted, or unknown is not ready.

Every post or reply goes through [git-pr-comment](./git-pr-comment.md), and only when you asked for it.

## It's working if

- Only one watcher runs for the PR.
- Ready means the gate passed on the latest head, not that the watcher exited.
- Ready waited for roborev and Pullfrog on that head only when this checkout opted in.
- Nothing merged or closed without your go.

## Where it fits

This is the last step of Ship. [commit](./commit.md) with `cp` or `cpp` starts it on the PR, and [it](../loop/it.md) runs it after `cpp`. Fixes go back to commit, and commit hands back here. When the PR is ready, the next step is `do-commit land`, only when you say go.
