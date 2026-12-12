---
title: "do-it: one skill from idea to pull request"
description: "Run one end-to-end ask in Claude Code or Codex: plan, build, and open a PR, or skip the plan for a bug. It never merges."
sidebar:
  label: "LFG"
---

# LFG

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-it
```

```bash
npx skills update do-it
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/loop/do-it)

<iframe src="/loop/lfg/" title="LFG: one ask from /do-it to a pull request" loading="lazy" style="width:100%;aspect-ratio:16/10;border:0"></iframe>

## What it does

`do-it` is the LFG runner: one explicit end-to-end ask, no menus, from the request to a shipped artifact. It routes by request shape. A vague idea runs [brainstorm](./brainstorm.md) when you are present, and [plan](./plan.md) in assumption mode when you are not. A feature goes plan, then build, then ship, then a watch on the PR until it is ready. A bug skips the plan and starts on the fix path. A PR you were asked to review goes to [git-pr-review](../workflow/git-pr-review.md) and never edits code.

It stops for missing plan input, a debug rethink, or a blocked child. Assumption mode writes its stated assumptions into the plan instead of stopping. Shipping follows [commit's publication routing](../workflow/commit.md#what-it-does). Plain `/do-it` never lands or merges. `/do-it land` is your go to merge, and only after babysit reports ready. `/do-it commit` stops at a local commit instead of opening a PR.

## Example

```
/do-it add a dark mode toggle to the settings page and open a PR
```

## When to reach for it

Type `/do-it`, or the agent reaches for it when you say LFG or let's go on autonomous end-to-end work. It will not fire on a vague "continue".

Reach for this when you want the whole loop run without a stop at each skill. For a step you review before the next, use [plan](./plan.md), [work](./work.md), or [commit](../workflow/commit.md). A bug you want diagnosed before anyone edits belongs in `do-debug`, not here.

## The run

**LFG** means the route is already chosen. Vague idea, and you are here: [brainstorm](./brainstorm.md), then `do-plan` on the requirements path it returns (`do-it` runs that handoff itself, because caller mode hides brainstorm's own Next). Vague idea, and you are not: [plan](./plan.md) in assumption mode. Either way the returned plan goes to `do-work`, the same build the feature route runs, then `do-commit cpp` (commit, push, PR, CI green), then [git-pr-babysit](../workflow/git-pr-babysit.md). Feature: `do-plan`, then the same `do-work` and ship. A plan path you name skips `do-plan` and goes straight to `do-work`, so the plan you gave is not revised. Bug: `do-debug` on the fix path, then the same ship step, with no build. External PR: [git-pr-review](../workflow/git-pr-review.md), which posts only when your ask named commenting. Children report back instead of offering their own menus, so the plan skips the Plannotator and Empryo approval gate.

After the build or a verified fix, a **learning** runs only when this run corrected a wrong belief. [docs](../workflow/docs.md) learning mode returns `done` either way: it writes one note, or skips with a reason when the code already carries it. Both continue to ship.

The run ends with a short report: what ran, artifact paths, PR URL if one exists, and why it stopped if it did. Then a Next block. After babysit reports the PR ready, next is land only when you say go, or review triage when comments land. `/do-it land` skips that wait and merges. A babysit stop after the PR opened is reported; the PR and branch stay as they are. After `/do-it commit`, next is publishing that commit.

Leaving mid-run is `/do-handoff`, not a substitute summary.

For dependent branches, publish with [gh-stack](../workflow/gh-stack.md). `do-it` does not run `cpp` against the top layer of a stack.

## It's working if

- You were not asked to pick a skill in the middle of the run.
- A feature produced a plan path, a build, and either a PR URL or a stated stop.
- A bug did not grow a new plan.
- Nothing merged, unless you typed `/do-it land` and babysit reported ready.

## Where it fits

This is the runner across the workflow, not a stage of it. Shape, build, and ship stay in [plan](./plan.md), `do-work`, [commit](../workflow/commit.md), and [git-pr-babysit](../workflow/git-pr-babysit.md). Parking the session for someone else is `do-handoff`. Review comments that arrive later go to [git-pr-review-triage](../workflow/git-pr-review-triage.md).
