---
title: "do-brainstorm: vague idea to a requirements file"
description: "In Claude Code, turn a vague idea into a requirements file: behavior, audience, what is out, and a success test. It does not pick libraries."
sidebar:
  label: "Brainstorm"
---

# Brainstorm

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-brainstorm
```

```bash
npx skills update do-brainstorm
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/loop/do-brainstorm)

## What it does

`do-brainstorm` turns a vague idea into a requirements file. The file records behavior, who it is for, what is out, and a success test. It does not choose libraries, file layout, or a build sequence.

The dialogue asks one question at a time, and only a decision the request and the repo cannot settle. The file is `docs/plans/YYYY-MM-DD-<topic>-requirements.md`, or the directory the project `AGENTS.md` names instead.

## Example

```
/do-brainstorm scope a weekly meal planner for a family of four that tracks leftovers
```

## When to reach for it

Type `/do-brainstorm`, or the agent reaches for it when you want to brainstorm or scope an idea. If you have no idea yet, it offers a few grounded options, you pick one, and then the dialogue runs. A feature whose behavior is already settled belongs to [plan](./plan.md).

## Requirements, not a plan

**Requirements** are the behavior, the boundary, and a success test a later reader can apply without guessing. Technology and task order stay out of the file. The file ends with `## todo.txt`. Those lines go onto the repo `todo.txt` with `do-todo`, if that skill is installed.

The file has these sections, and an empty one is left out: Goal, In scope, Out of scope, Success, Constraints, Decisions, and Open questions, with `## todo.txt` always last. Success has to be something a later run can watch fail. A technology choice goes in only as a constraint you stated yourself; everything else about how waits for the plan. If you stop early, the file keeps what is settled and lists the rest under Open questions.

**Ready check:** a later reader can name the behavior, the boundary, and the success test without guessing. Until that holds, it asks another question.

## No idea yet

Ask for options and it asks one question about the area or constraint. Then it reads the repo's top-level docs and that area, and stops at three to five one-sentence options grounded in what is already there. You pick one, and that pick becomes the idea. "Surprise me" counts as a pick: it takes the option most grounded in the repo and says so. It writes no separate ideas file.

When the Ready check passes, the skill offers `do-plan` and waits. It does not load the next skill until you pick it.

## It's working if

- The file states behavior, boundary, and a success test someone can fail.
- It has no implementation units.
- The run stopped on the Next block instead of editing code.

## Where it fits

Shape starts here. [plan](./plan.md) writes the how. [doc-review](./doc-review.md) checks the doc. [work](./work.md) executes. Attacking the idea belongs to [redteam](../core/redteam.md). PRD and spec prose belongs to `do-tech-writing`. A UX flow tree belongs to `do-ux-flow-plan`.
