---
title: "do-show-me: explain a topic with a small visual"
description: "In Claude Code or Cursor, explain the current topic with a compact visual instead of prose: a tree, a Mermaid diagram, a diff, or one HTML file."
sidebar:
  label: "Show me"
---

# Show me

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-show-me
```

```bash
npx skills update do-show-me
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/content/do-show-me)

Upstream: [humanlayer/skills](https://github.com/humanlayer/skills/tree/main/plugins/show-me) ([post](https://www.humanlayer.com/blog/show-me-skill))

## What it does

`do-show-me` makes the agent explain the current topic with compact visuals instead of walls of prose. It picks the smallest view that makes the point: pseudocode, a call tree, a component tree, a shallow file tree, a Mermaid diagram, a `diff` of any of those, or one focused HTML file when the idea is too dense for text.

An HTML file is reviewed in Plannotator when that tool or the `plannotator` command is installed. Approved ends the review. Annotated feedback is applied and the file is reviewed again. If Plannotator is not installed, the file is opened locally instead. The skill never fires on its own. You call it when a reply got too dense to read.

## Example

```
/do-show-me sketch the call tree for adding a discount code to the cart checkout
```

## When to reach for it

Type `/do-show-me` after a reply full of jargon, or before the agent writes code, to talk through the shape of the change: types, signatures, call stacks. It also helps when reviewing a large diff to decide what to dig into.

## The views it picks

Each view answers a different kind of question. The agent uses one or a few, rarely all of them:

- **Pseudocode** for logic or an algorithm.
- **A call tree** for runtime control flow: which function calls which.
- **A component tree** for UI structure, with the state and module boundaries that matter.
- **A shallow file tree** for file responsibility or a broad refactor.
- **Mermaid** for component interaction, control flow, or data flow.
- **A `diff`** when the point is what changes and the surrounding shape already exists. The diff matches the topic: a component change, a file layout change, a call stack change, or a state change.
- **The whole block** when most of it is new, or when you need a target shape you can copy.
- **One HTML file** for a visual UI, a layout, a state comparison, or a concept too dense for Mermaid. It is a diagram, an infographic, or a short slide deck. It uses the product's colors, type, spacing, and components, with real labels and data, and works on desktop and mobile.

Each visual sits next to the short text it supports. It keeps only the calls, files, props, states, and boundaries your current question needs.

## Where it fits

A standalone you reach for anytime. [art](./art.md) makes polished static visuals for an audience. `do-show-me` makes quick working sketches for you, inside the conversation.
