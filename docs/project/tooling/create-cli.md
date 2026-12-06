---
title: "do-create-cli: generate a TypeScript CLI"
description: "Generates a TypeScript CLI with Bun setup, docs, JSON output, and exit codes, starting at the simplest tier. Use it in Cursor to make or extend a CLI."
sidebar:
  label: "CreateCLI"
---

# CreateCLI

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-create-cli
```

```bash
npx skills update do-create-cli
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/project/tooling/do-create-cli)

## What it does

CreateCLI generates a production-ready TypeScript command-line tool, including
its implementation, Bun package setup, strict TypeScript configuration,
documentation, JSON output, and exit-code behavior. It also routes work to
creating a CLI, adding a command, or upgrading the CLI's complexity tier.

Its defining constraint is to start with the simplest tier that fits: manual
argument parsing is the default, Commander.js is for grouped or nested command
surfaces, and oclif is reference-only for rare enterprise-scale cases.

## Example

```
/do-create-cli create a TypeScript CLI to list open GitHub pull requests as JSON
```

## When to reach for it

Type `/do-create-cli`, or the agent reaches for it automatically when a request is
to create a TypeScript CLI, wrap an API, add a command, or replace a complex
shell script with a command-line tool.

Reach for it when the deliverable is a usable command-line interface rather than
an application feature. For the engineering standards that guide TypeScript and
Effect changes more broadly, use
[coding-standards](../typescript/ts-standards.md).

## A CLI-first delivery

The generated interface is designed to be deterministic and composable: the
same input produces the same JSON output, so people and other tools can reliably
pipe it onward. Each generated CLI includes help and usage material alongside
configuration, typed source, actionable errors, and compliant success or error
exit codes.

Tier selection follows the command surface, not anticipated prestige. Simple
API clients, data transformers, and automation tools generally stay with a
small zero-dependency parser; complex subcommands and nested options earn the
Commander.js tier.

## The three tiers

- **Tier 1, manual parsing (the default).** It reads `process.argv` with no
  framework dependency, on Bun and TypeScript. It fits two to ten commands with
  simple flags and values, JSON output, and no subcommands.
- **Tier 2, Commander.js.** Framework parsing with subcommands, nested options,
  and generated help. It fits ten or more commands that need grouping, complex
  nested options, a plugin architecture, or several output formats.
- **Tier 3, oclif.** Documentation only, with no templates, for the rare
  enterprise-scale plugin system.

## What every CLI ships with

Every generated CLI includes a `README.md` with usage and examples, a
`QUICKSTART.md` for common patterns, `--help` text, a Bun `package.json`, a
strict `tsconfig.json`, and a `.env.example` configuration template. Its errors
carry context, and its output pipes cleanly into tools such as `jq` and `grep`.

The skill routes each request to one of three workflows: create a CLI, add a
command to an existing one, or upgrade it to a higher tier.

## Where it fits

CreateCLI is a project-creation skill for command-line tools. It produces a
complete CLI rather than a general TypeScript coding style; apply
[write-typescript](../typescript/write-typescript.md) for day-to-day TypeScript authoring
and [lean-ts-patterns](./lean-ts-patterns.md) when lightweight,
zero-dependency TypeScript patterns are the central concern.
