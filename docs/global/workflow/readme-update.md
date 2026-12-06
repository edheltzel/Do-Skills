---
title: "do-readme-update: fix a README that drifted"
description: "Point Claude Code or Codex at a README that drifted from install steps, commands, and flags. It fixes only the drift, or runs the repo's generator."
sidebar:
  label: "README update"
---

# README update

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-readme-update
```

```bash
npx skills update do-readme-update
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/workflow/do-readme-update)

## What it does

`do-readme-update` brings any repository's README back in line with the code:
install steps, commands, flags, config, structure, and links. It reads the
truth from manifests, scripts, `--help` output, and the git history since the
README last changed, then fixes only what drifted. The defining constraint is
that it never hand-edits a generated region: if the repo has a README
generator, it runs that instead.

## Example

```
/do-readme-update fix the README install steps and command flags after the CLI rename
```

## When to reach for it

Type `/do-readme-update`, or the agent reaches for it automatically when a
README is stale or a change adds, removes, or renames something the README
describes.

Reach for it to keep an existing README accurate. To write a new doc page from
scratch, use [docs](./docs.md); for tone and terseness, use
[tech-writing](./tech-writing.md).

## Drift, not rewrite

The skill compares each README claim against the repo and sorts it as wrong,
missing, or dead. It keeps the author's headings, order, and voice, copies
commands verbatim from the manifest, and runs any changed command that is safe
to run locally before calling the README done.

## Where the truth comes from

It reads sources, never memory or the README itself:

- **Install and setup:** manifests such as `package.json`, `pyproject.toml`,
  `Cargo.toml`, or `go.mod`, the lockfile's package manager, and runtime
  versions from `.nvmrc`, `.tool-versions`, or `engines`.
- **Commands:** manifest scripts, Makefile, justfile, or Taskfile targets, and
  CLI `--help` output.
- **Config:** `.env.example`, config files and schemas, and flags.
- **What changed:** the git log and diff since the README was last touched.

Generated regions are found by marker comments, a "generated" header, or a
generator script that `AGENTS.md` or `CONTRIBUTING.md` may name. It adds a
section only when a user-visible feature has no home, and leaves license,
attributions, and badges alone unless they are wrong. It never runs deploy,
publish, or release commands to check a README, and it reports anything it
could not verify.

## It's working if

- Every command in the README exists and runs as written.
- Every relative link resolves.
- Generated regions changed only through their generator.

## Where it fits

Periodic maintenance you reach for after shipping changes. It sits in Workflow
next to [commit](./commit.md): update the README, then commit both together. A new doc page beyond the README belongs to [docs](./docs.md).
