---
title: "do-teach-me: learn a topic over sessions"
description: "Teaches you a new skill or concept over several sessions, keeping your goal, lessons, reference sheets and progress as files in the workspace."
sidebar:
  label: "Teach me"
---

# Teach me

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-teach-me
```

```bash
npx skills update do-teach-me
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/core/do-teach-me)

## What it does

`do-teach-me` turns the current folder into a teaching workspace and teaches one topic over many sessions. It keeps the state as files: `MISSION.md` for why you are learning, HTML lessons that each teach one tightly scoped thing, printable reference sheets, a resource list, and numbered learning records of what you have learned. Each session starts from those records, so the next lesson builds on what you already know instead of starting over.

## Example

```
/do-teach-me SQL window functions, so I can write our reporting queries myself
```

## When to reach for it

You invoke this by typing `/do-teach-me`. The agent won't reach for it on its own. Run it in a folder you keep for the topic.

## Where it fits

A standalone for learning. To talk one problem through right now, use [ducky](./ducky.md). For a quick visual explanation inside the conversation, use [show-me](../content/show-me.md).
