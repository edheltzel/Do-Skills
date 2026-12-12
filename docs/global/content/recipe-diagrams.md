---
title: "do-recipe-diagrams: recipes as flow tables"
description: "Turns any recipe into a high-resolution Cooking for Engineers-style PNG table with ingredient streams, joins, temperatures and timings."
sidebar:
  label: "Recipe diagrams"
---

# Recipe diagrams

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-recipe-diagrams
```

```bash
npx skills update do-recipe-diagrams
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/content/do-recipe-diagrams)

## What it does

`do-recipe-diagrams` reads a recipe, turns it into a dependency graph, and renders that graph as a Cooking for Engineers-style PNG table. Ingredients are rows, stages are columns, and a cell that spans several rows is the step that combines them. Every quantity, temperature, time and doneness cue in the source lands somewhere in the table, and the skill checks that before it renders.

## Example

```
/do-recipe-diagrams banana bread from this recipe: <paste or link>
```

## When to reach for it

You invoke this by typing `/do-recipe-diagrams`. The agent won't reach for it on its own.

## Prerequisites

Python 3 and ImageMagick.

## Where it fits

A standalone for one job. For diagrams of systems and processes, use [diagram-design](../../project/design/diagram-design.md).
