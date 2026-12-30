---
title: "Install agent skills for Claude Code and Codex"
description: "Install one skill or a whole group with npx skills, for Claude Code, Codex, Cursor, or Pi. You need a harness and Node.js 22 or newer first."
sidebar:
  label: "Install"
---

# Install

## What you are installing

A **skill** is an instructions file, called `SKILL.md`, that your coding agent reads. It tells the agent how to do one job well, such as planning a change or writing a commit.

An **agent harness** is the app that runs the agent. Claude Code, Codex, Pi, Cursor, and Empryo are harnesses. You must already have one installed. Skills do nothing on their own. See the [glossary](./glossary.md) for other terms.

## Prerequisites

- An agent harness, installed and signed in.
- Node.js 22 or newer. The installer runs through `npx`, which ships with Node.js.

Check your version:

```bash
node -v
```

## Start small

[Ducky](../core/ducky.md) helps you talk through a bug before you edit code. Read its [instructions](https://github.com/edheltzel/Do-Skills/blob/master/skills/global/core/do-ducky/SKILL.md), then run this in your project:

```bash
npx skills add edheltzel/Do-Skills --skill=do-ducky
```

Open your agent in the same project. Choose the example for your agent:

- Claude Code or Cursor: `/do-ducky My test passes locally but fails in CI. Help me think it through.`
- Codex: `$do-ducky My test passes locally but fails in CI. Help me think it through.`
- Pi: `/skill:do-ducky My test passes locally but fails in CI. Help me think it through.`

Ducky will ask about the failure. Share the test output and what you expected to happen.

## Global or project

Skills come in two scopes.

- **Global** skills help in any repo. Install them once per machine with `-g`.
- **Project** skills fit one stack, such as frontend or TypeScript. Install them from inside the project that needs them.

Each scope is split into groups, which are folders of related skills. The global groups are core, loop, workflow, operations, and content. The project groups are typescript, frontend, design, backend, tooling, swift, and marketing.

Every global skill, once per machine. `-y` skips the questions:

```bash
npx skills add edheltzel/Do-Skills/skills/global -g -y
```

For the full [idea-to-PR workflow](../loop/it.md), install the global set so `do-it` can call skills such as `do-plan`. Sign in to the GitHub CLI (`gh`) and choose a repository where you can push a branch and open a pull request. Use the same command prefix as above with `do-it` instead of `do-ducky`.

One stack, from inside a project. For a frontend project, add the shared TypeScript group too:

```bash
npx skills add edheltzel/Do-Skills/skills/project/typescript -y
npx skills add edheltzel/Do-Skills/skills/project/frontend -y
```

Or pick one group. Run the project ones from inside the project:

| Group | Scope | Install |
| --- | --- | --- |
| Core | global | `npx skills add edheltzel/Do-Skills/skills/global/core -g -y` |
| Loop | global | `npx skills add edheltzel/Do-Skills/skills/global/loop -g -y` |
| Workflow | global | `npx skills add edheltzel/Do-Skills/skills/global/workflow -g -y` |
| Operations | global | `npx skills add edheltzel/Do-Skills/skills/global/operations -g -y` |
| Content | global | `npx skills add edheltzel/Do-Skills/skills/global/content -g -y` |
| TypeScript | project | `npx skills add edheltzel/Do-Skills/skills/project/typescript -y` |
| Frontend | project | `npx skills add edheltzel/Do-Skills/skills/project/frontend -y` |
| Design | project | `npx skills add edheltzel/Do-Skills/skills/project/design -y` |
| Backend | project | `npx skills add edheltzel/Do-Skills/skills/project/backend -y` |
| Tooling | project | `npx skills add edheltzel/Do-Skills/skills/project/tooling -y` |
| Swift | project | `npx skills add edheltzel/Do-Skills/skills/project/swift -y` |
| Marketing | project | `npx skills add edheltzel/Do-Skills/skills/project/marketing -y` |

To see what a group holds without installing it, add `--list`:

```bash
npx skills add edheltzel/Do-Skills/skills/project/frontend --list
```

To install one skill by name, use its exact listed name:

```bash
npx skills add edheltzel/Do-Skills --skill=do-commit
```

## Managing a set with GAP

If you use the same skills on several machines, include them in your [GAP](./glossary.md#gap) distro. You can also pick individual skills by name with `gap add`. The [catalog](https://github.com/edheltzel/Do-Skills/blob/master/gap-utility.toml) lists the names GAP recognizes.

## Choose your agent

Use `-a` to pick which agents get the skill. Repeat it for more than one:

```bash
npx skills add edheltzel/Do-Skills --skill=do-ducky -a claude-code
npx skills add edheltzel/Do-Skills --skill=do-ducky -a claude-code -a pi
```

Without `-a`, the installer uses your last selection, or the agents it detects.

## Check it worked

List what is installed:

```bash
npx skills list
```

Look for `do-ducky` in the list. Run [your agent’s example](#start-small) in the same project. Ducky should ask about the failing test.

## Update

```bash
npx skills update -g -y
```

That updates every global skill. Leave out `-g` inside a project to update that project's skills, or name one skill: `npx skills update do-ducky`.

An update does not install skills that were added to a group later. To get those, run the group's install command again. `--discover` also finds new skills, but it looks at the whole collection, not only the groups you chose.

## Remove

```bash
npx skills remove do-ducky
```

Add `-g` for a skill you installed globally.

To add or change skills in this collection, see [Managing skills](https://github.com/edheltzel/Do-Skills/blob/master/CONTRIBUTING.md#managing-skills).

## Read before you install

A skill is a set of instructions your agent follows, and some can run commands. Open the skill's `SKILL.md` on GitHub first and read what it asks the agent to do. Install only what you understand.

Next: [Glossary](./glossary.md), or the [repo README](https://github.com/edheltzel/Do-Skills#readme).
