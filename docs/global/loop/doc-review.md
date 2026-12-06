---
title: "do-doc-review: fix a plan or requirements doc"
description: "Read one requirements or plan doc and fix gaps, contradictions, and unverifiable steps in place. An adequate doc gets no other edits."
sidebar:
  label: "Doc review"
---

# Doc review

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-doc-review
```

```bash
npx skills update do-doc-review
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/loop/do-doc-review)

## What it does

`do-doc-review` reads one requirements or plan doc and fixes it in place. The pass looks for gaps, contradictions, unverifiable steps, and scope creep. An adequate doc gets no other edits.

The last line of the file is `Review complete`. That line is how a later skill knows this pass already happened. Called by [plan](./plan.md), it returns a status instead of a menu.

## Example

```
/do-doc-review docs/plans/invoice-export.md and fix gaps before we build it
```

## When to reach for it

Type `/do-doc-review` and pass the file, or the agent reaches for it when you ask to review a requirements file or a plan before anyone builds from it. [plan](./plan.md) runs it automatically with `mode:return-to-caller`. Prose polish of a PRD is not this skill.

## One pass

The review is **one pass**. No personas and no second model. It fixes what the doc and the repo already decide, and it leaves a blocker when only you can close the gap. It does not add a unit the doc never committed to.

It checks four things and nothing else:

- **Gaps:** a later reader would have to invent behavior, a boundary, or a check.
- **Contradictions:** two parts that cannot both be true.
- **Unverifiable steps:** a success line or unit with no way to tell it is done. When a unit already says what done looks like, the pass writes the missing Verify line from it. When it would have to invent the check, it flags a Blocker.
- **Scope creep:** work nobody asked for moves to Out of scope. Work you asked for stays.

It classifies the doc by content, not filename: units with verification steps make it a plan, and behavior and scope without them make it requirements. An HTML doc is edited as HTML. With no path given, it takes the newest `*-requirements.md` or `*-plan.md` in the plans folder. It keeps a `## todo.txt` heading just above the last line and does not invent tasks.

Standalone, an implementable plan offers [work](./work.md). Anything else offers [plan](./plan.md). Either way it waits for the pick.

## It's working if

- The file's last line is `Review complete`.
- Settled product decisions are unchanged.
- A caller got `status: done`, `blocked`, or `needs-human`, plus the path, and no menu.

## Where it fits

Shape, immediately after [plan](./plan.md). You can also run it on a [brainstorm](./brainstorm.md) requirements file. Attacking the idea belongs to [redteam](../core/redteam.md). Executing belongs to [work](./work.md).
