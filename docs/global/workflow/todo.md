---
title: "do-todo: todo.txt tasks with the tuxedo CLI"
description: "Tracks tasks in a todo.txt per repo plus a global list that routes to each one, using the tuxedo CLI, with end-of-turn upkeep by the agent."
sidebar:
  label: "Todo"
---

# Todo

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-todo
```

```bash
npx skills update do-todo
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/workflow/do-todo)

## What it does

`do-todo` keeps your tasks in plain todo.txt files through the `tuxedo` command line. Each repo has its own `todo.txt`, and a global `~/todo.txt` holds personal tasks plus one route line per project that points at its list. The agent names both files on every command, so a stray environment variable cannot send a write to the wrong list. At the end of a turn that changes the work, the agent adds, completes, blocks or rewrites the matching task itself.

It also tracks dependencies between tasks with `id:` and `dep:` tags, holds with `@waiting`, and which tasks are ready to start.

## Example

```
/do-todo add a follow-up to rotate the staging API key next Friday
```

## When to reach for it

Type `/do-todo`, or the agent reaches for it automatically when you mention todo.txt, tuxedo, todos, follow-ups or personal tasks.

## Prerequisites

The `tuxedo` command line installed.

## Where it fits

It is the task list the rest of the workflow reads. `do-regroup` uses the routes to check status across projects, and plans and handoffs add their tasks here. For work tracked on a GitHub Projects board instead, use [gh-pm](./gh-pm.md).
