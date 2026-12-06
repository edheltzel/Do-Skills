---
title: "do-first-principles: rebuild from hard facts"
description: "Break a problem into facts that cannot change, challenge the soft constraints, and rebuild from those. Policies and hunches are not treated as truths."
sidebar:
  label: "First principles"
---

# First principles

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-first-principles
```

```bash
npx skills update do-first-principles
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/core/do-first-principles)

## What it does

`first-principles` breaks a problem into irreducible facts, challenges the constraints wrapped around it, and rebuilds a solution from what cannot change. It produces a parts breakdown, a constraint table, and a reconstructed solution.

Its defining distinction is that only hard constraints are immutable. Policies, conventions, market prices, and unvalidated beliefs are soft constraints or assumptions to challenge—not fundamental truths to inherit.

## Example

```
/do-first-principles Rebuild our SaaS onboarding so users reach the product before a 12-field signup form
```

## When to reach for it

Type `/do-first-principles`, or the agent reaches for it automatically when inherited assumptions may be restricting the solution space.

Reach for it when you need to question what is truly required, escape an inherited form, or reason from fundamentals rather than analogy. For an adversarial critique of an existing idea or plan, use [redteam](./redteam.md) instead.

## Deconstruct, challenge, reconstruct

Deconstruct the problem into constituent parts and actual values. Challenge every stated constraint by classifying it as hard, soft, or an assumption. Then reconstruct an optimal solution from the hard constraints alone, optimizing function rather than the traditional form.

The output should make the limiting assumption visible: state the fundamental truths, explain the resulting solution, and identify whether the current approach is optimizing the right thing.

## Three kinds of constraint

| Type | What it is | Example | Can it change? |
| --- | --- | --- | --- |
| Hard | Physics or reality | Data cannot travel faster than light | No |
| Soft | A policy or a choice | "We always use REST APIs" | Yes |
| Assumption | A belief nobody tested | "Users won't accept that UX" | Maybe false |

The skill's own example: "Cloud hosting costs $10,000 a month, that's just what
it costs." Deconstructed, the bill is compute, storage, bandwidth, and managed
services. Challenged, managed Kubernetes and the region turn out to be choices,
and $10,000 is a market price, not a fundamental cost. Reconstructed, the actual
compute need is $2,000; the other $8,000 is convenience being paid for.

The analysis ends with one sentence: the assumption that was limiting you.

## Analysis before implementation

This is a reasoning skill, not an instruction to implement a fix. Use it to analyze a problem; when the task is simply to make a change, do the work directly. When assumptions prove wrong, rebuild from hard constraints rather than patching the inherited solution.

## Where it fits

A standalone analysis skill for decisions, designs, and stuck problems. [Redteam](./redteam.md) can use its constraint challenge to attack assumed boundaries, while this skill remains focused on rebuilding from the facts that survive scrutiny.
