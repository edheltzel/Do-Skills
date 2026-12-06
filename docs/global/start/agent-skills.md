---
title: "What are agent skills? SKILL.md files"
description: "Agent skills are SKILL.md instruction files that Claude Code, Codex, Cursor and Pi load on demand. What a skill is, how it works, and how to install one."
sidebar:
  label: "What are agent skills?"
---

# What are agent skills?

An **agent skill** is a folder with a `SKILL.md` file that teaches a coding agent one job, such as planning a change, writing a commit, or reviewing a pull request. The agent reads the skill only when the job comes up, follows its steps, and leaves it out of the way the rest of the time. Claude Code, Codex, Cursor, Pi and Empryo all read the same format, so one skill works across them.

Do Skills is a curated set of these skills: a loop that takes a change from idea to pull request, plus stack skills for frontend, TypeScript, design, Swift and more.

## What is inside a skill

A skill is plain text. The `SKILL.md` file starts with a short header:

```markdown
---
name: do-commit
description: Commit local changes as a Conventional Commit. Use when the user says commit, push, ship, or open a PR.
---

# Commit

Steps the agent follows...
```

- **name** is the command you type, such as `/do-commit`.
- **description** tells the agent when to use the skill. The agent sees every description, and loads the full file only when one matches what you asked.
- **The body** holds the steps, rules and checks. Longer detail sits in extra files next to `SKILL.md`, which the agent opens only when a step needs them.

Because the agent loads a skill only when it is needed, you can install many skills without filling the agent's context.

## Skills, prompts and rules files

| | Agent skill | Rules file (AGENTS.md, CLAUDE.md) | Prompt you paste |
| --- | --- | --- | --- |
| Loaded | Only when the job comes up | Every session | Once, by hand |
| Scope | One job, done the same way each time | Project-wide habits | One request |
| Shared | Installed from a repo, updated with one command | Copied per project | Not shared |

Use a rules file for what always applies. Use a skill for a job you want done the same way every time.

## Install an agent skill

You need an agent harness and Node.js 22 or newer. The `skills` installer copies a skill into the folder your agent reads:

```bash
npx skills add edheltzel/Do-Skills --skill=do-it
```

Pick the agents with `-a`, once per agent:

```bash
npx skills add edheltzel/Do-Skills --skill=do-it -a claude-code -a codex -a cursor
```

Check that your agent lists it: `/skills` in Codex, or type `/` in Claude Code, Cursor or Pi and look for `do-it`. Call it with `/do-it` in Claude Code and Cursor, `$do-it` in Codex, and `/skill:do-it` in Pi. `do-it` hands work to other loop skills, so install the global set from the [install guide](./install.md) before a full run. The [install guide](./install.md) covers global and project installs, updates and removal.

## Where to start

- [LFG](../loop/it.md): one command that plans, builds, commits and opens the pull request.
- [Plan](../loop/plan.md): turns a request into a plan you approve before any code changes.
- [Commit](../workflow/commit.md): Conventional Commits, push, and a pull request.
- [Skill Craft](../core/skill-craft.md): write and review your own `SKILL.md`.
- [Skill docs](https://doskills.edheltzel.codes/docs/): every skill with a docs page, global and per stack. The [repository README](https://github.com/edheltzel/Do-Skills#readme) lists every skill.

## Read before you install

A skill is a set of instructions your agent follows, and some can run commands. Open the skill's `SKILL.md` on GitHub and read what it asks the agent to do before you install it.

Next: [Install](./install.md), or the [Glossary](./glossary.md).
