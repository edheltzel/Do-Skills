---
title: "do-illo: print-style editorial illustrations"
description: "Turn an idea or article into a print-style illustration: one scene, a mini-comic, a diagram, or a cutout. It runs only when you ask for illo."
sidebar:
  label: "Illo"
---

# Illo

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-illo
```

```bash
npx skills update do-illo
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/content/do-illo)

Upstream: [tmchow/illo-skill](https://github.com/tmchow/illo-skill)

## What it does

`do-illo` turns an idea or article into a print-style editorial illustration. A recurring mascot performs the idea in one scene, a mini-comic, an explainer diagram, or a transparent cutout.

It is a house style, not a generic image generator. It fires only when you invoke it or ask for "illo", not on ordinary illustrate or draw requests.

## Example

```
/do-illo mini-comic of our mascot walking a teammate through a failed deploy and the rollback that saved it
```

## When to reach for it

Type `/do-illo` or say "illo". Use it for article illustrations, one-concept scenes, surprise or random art, mini-comics, explainer diagrams, or character cutouts.

For general static visuals that are not this print-mascot style, use [art](./art.md).

## Four ways to draw an idea

The mascot is always the one performing the idea, never decoration. One image explains one idea: a key judgment, a flow, a before and after, a trap, or a loop.

- **Editorial scene**, the default: one caught moment.
- **Mini-comic**: two to four panels inside one image, when an idea moves through stages, such as a fail and its fix.
- **Explainer**: the same mascot and look drawing a hand-built diagram, such as labeled stages, a fan-out, a timeline, a loop, or a stack. Asking for a flowchart gets labeled stages in the pack's look, not a formal boxes-and-diamonds chart.
- **Cutout**: the mascot alone on a transparent PNG, with no scene or text, for overlay work.

"Surprise me" picks a character and builds three candidate sayings. You choose one, or add `--autopick` to let the skill choose. For an X Article banner it renders at 1536 × 640 px.

## Looks and characters

The method stays fixed. The character pack and palette are the settings, and each pack carries its own look. There are seventeen bundled looks: riso by default, plus blueprint, woodcut, pixel, clay, manila, chalk, phosphor, enamel, gouache, felt, diorama, sketchbook, bricks, fizz, bloom, and snes. The default mascot is Blot, a deadpan ink-drop in riso. Palettes come from presets, your own palette file, or one color.

It is not a photo (except the toy-brick `bricks` look), a logo, a corporate infographic, or a UI mockup. To use your own mascot, ask it to build a character. Community characters install with its `packs install` command.

## Prerequisites

Needs `python3` and one image backend: Codex CLI, Grok CLI, Grok Bot's image tool, or an OpenRouter key via `scripts/illo.py init`. Config lives in `~/.config/illo/`.

## Where it fits

`do-illo` sits next to `do-art` in Content. `do-art` covers many formats and models. `do-illo` is Trevin Chow's editorial mascot pipeline, with its own engine and character packs.
