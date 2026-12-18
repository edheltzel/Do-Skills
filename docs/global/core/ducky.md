---
title: "do-ducky: rubber-duck debugging partner"
description: "A rubber-duck thinking partner for bugs and half-formed ideas. It asks questions and holds back fixes until the goal, proof and scope are clear."
sidebar:
  label: "Ducky"
---

# Ducky

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-ducky
```

```bash
npx skills update do-ducky
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/core/do-ducky)

## What it does

`do-ducky` is a calm thinking partner. You explain the bug or the idea out loud, and it asks one question at a time until the gap between what you mean and what is happening shows up. It refuses fix advice until four things are clear: a written goal, proof that something is broken or missing, a list of what you will not build or change, and what else the change touches. It does not write code, edit files or open a pull request unless you ask.

## Example

Use `/do-ducky` in Claude Code or Cursor, `$do-ducky` in Codex, or `/skill:do-ducky` in Pi. Here’s an example in Claude Code:

```
/do-ducky the export works locally but the CSV is empty in staging
```

## When to reach for it

Your agent can select `do-ducky` automatically when you ask to talk through a bug or clarify an idea before making a change. To start Ducky yourself, use the command for your agent above.

## Where it fits

Use it before the loop starts. When the idea is clear, [brainstorm](../loop/brainstorm.md) writes it down as requirements and [plan](../loop/plan.md) decides how to build it. To attack an idea instead of clarifying it, use [redteam](./redteam.md). To learn a topic over several sessions, use [teach-me](./teach-me.md).
