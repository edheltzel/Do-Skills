---
title: "do-diagram-design: diagrams from plain English"
description: "Turns plain English into editorial diagrams as HTML with inline SVG, across 52 types. Use it in Cursor when a diagram should match your brand."
sidebar:
  label: "Diagram design"
---

# Diagram design

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-diagram-design
```

```bash
npx skills update do-diagram-design
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/project/design/do-diagram-design)

## What it does

`do-diagram-design` turns plain English into editorial-quality diagrams: 52 types, from architecture, flowchart and sequence to Sankey, Wardley map and swimlane, each written as one self-contained HTML file with inline SVG. It can also export to PNG and import `.drawio`, Mermaid, Excalidraw and PlantUML sources.

Every diagram is drawn from a single style guide of tokens (paper, ink, accent, fonts), so the output matches your brand instead of a default rounded-box look. It is copied from [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) and renamed with the `do-` prefix.

## Example

```
/do-diagram-design a sequence diagram of the login flow, between the browser, the API and the auth service
```

## When to reach for it

Type `/do-diagram-design`, or the agent reaches for it automatically when a task fits ("diagram this", "convert this Mermaid file", "make this presentable").

Reach for this when a diagram will be read by people and should look designed. For a diagram that is only quick text inside a doc, plain Mermaid is lighter.

## Prerequisites

The first diagram in a project pauses once to ask you to customise the style guide (`references/style-guide.md`). PNG export needs a Chromium; the HTML and SVG output needs nothing.

## One style guide, many types

- **Pick the pattern, then the type.** The skill chooses a semantic pattern (how the thing behaves), then a visual type (how it is laid out), and reads that type's reference file.
- **Skin once.** Colours, fonts and node treatments come from the style guide, so every diagram in a project agrees.
- **Taste gate.** A pre-output checklist rejects the common failures before you see the file.

## It's working if

- A new diagram uses your palette and fonts, not the shipped defaults.
- Names sit in sans, ports and commands in mono, and nothing overlaps or runs off the canvas.

## Where it fits

A standalone design step. It pairs with [do-make-logo](./make-logo.md) when the brand tokens come from a new mark, and with [do-make-motion](./make-motion.md) when a diagram becomes a video.
