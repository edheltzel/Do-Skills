---
title: "anatomy: isometric SVG explainer figures"
description: "Builds detailed, interactive isometric SVG figures that explain a technical idea as a real machine, with shading, live readouts and calm motion."
sidebar:
  label: "Anatomy"
---

# Anatomy

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=anatomy
```

```bash
npx skills update anatomy
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/content/anatomy)

## What it does

`anatomy` draws a technical idea as a small physical machine: a test rig, a dial gauge, a lock, a plotter. Every figure is built from many small solid parts with four-tone shading, sits in a framed card with a title, a hint and a live readout, and moves with calm, eased motion. Every number the figure shows comes from the same model that moves its parts, so the drawing cannot drift from what it explains.

It works without a framework, as TypeScript or JavaScript that writes SVG and HTML, or in React and Next.js. It can add WebGL effects such as fire, water or lamp light that stay in the same isometric view.

## Example

```
/anatomy show how a rate limiter's token bucket refills and drains
```

## When to reach for it

Type `/anatomy`, or the agent reaches for it automatically when you want an isometric illustration, a figure for docs, a blog post or a landing page, or an interactive explainer of how a system works.

## Prerequisites

Node.js 20.10 or later, and Chrome or Chromium for the built-in checks.

## Where it fits

Pick `anatomy` when one idea deserves a crafted, interactive figure. [illo](./illo.md) draws lighter editorial illustrations, [art](./art.md) makes static images and infographics, and [show-me](./show-me.md) sketches a quick visual inside the conversation.
