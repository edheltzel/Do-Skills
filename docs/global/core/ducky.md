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

```
/do-ducky the export works locally but the CSV is empty in staging
```

## When to reach for it

Type `/do-ducky`, or the agent reaches for it automatically when you want to talk a bug or a fuzzy requirement through before any fix.

## Where it fits

Use it before the loop starts. When the idea is clear, [brainstorm](../loop/brainstorm.md) writes it down as requirements and [plan](../loop/plan.md) decides how to build it. To attack an idea instead of clarifying it, use [redteam](./redteam.md). To learn a topic over several sessions, use [teach-me](./teach-me.md).
