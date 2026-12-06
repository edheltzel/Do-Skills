---
title: "do-ts-standards: change TypeScript safely"
description: "A method for TypeScript changes: set local rules, design public types, implement, then verify. In Claude Code, failures stay explicit values."
sidebar:
  label: "TypeScript coding standards"
---

# TypeScript coding standards

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-ts-standards
```

```bash
npx skills update do-ts-standards
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/project/typescript/do-ts-standards)

## What it does

This skill provides a correct-by-construction method for changing TypeScript:
establish local rules, trace caller-visible behavior, design public types and
services, implement the complete change, then verify through public interfaces.

Its defining constraint is that expected failures are explicit values and
external data is parsed into meaningful application or domain types before it
reaches inner code.

## Example

```
/do-ts-standards add a signup service that parses request JSON into domain types and returns explicit validation errors
```

## When to reach for it

Type `/do-ts-standards`, or the agent reaches for it automatically when a
TypeScript change needs the project's engineering standards.

Reach for it when a change crosses types, errors, services, schemas, or tests
and needs a coherent end-to-end design. For Effect code, use
[backend](../backend/backend.md) (its Effect guide). For a narrower boundary-first approach to
untrusted data, use [parse-dont-validate](./parse-dont-validate.md); for general
TypeScript authoring style, use [write-typescript](./write-typescript.md).

## The changed-behavior loop

The work starts at the observable operation rather than at a convenient file.
It maps inputs, decisions, effects, failures, state transitions, external
representations, and test surfaces to their owners. Public inputs, outputs,
expected errors, and service interfaces are then made explicit before the
implementation is filled in.

The skill keeps unrelated legacy behavior contained at the nearest existing
edge. New abstractions must pass a deletion test: removing one should spread
meaningful complexity into callers, not merely remove a name.

## When rules conflict

The skill settles a clash between its rules and the repository in a fixed order:
correctness, safety, and debuggability first; then these standards for new code
and the behavior being changed; then the repository's compatible conventions.
Incompatible older patterns are contained at the nearest edge, unrelated
behavior stays unchanged, and meaningful trade-offs go in a comment or an ADR.

Before it designs anything, it reads the references that apply to the change:
errors, parsing and schemas, domain types and state, services and adapters,
persistence, workflows and idempotency, configuration and resources, sensitive
data and observability, testing, TypeScript safety, file layout, and comments.
Tests exercise behavior through real interfaces, with real or faithful
implementations rather than module mocks.

## Where it fits

This is the broad engineering baseline for TypeScript changes. Effect code also
uses [backend](../backend/backend.md) (its Effect guide). [typescript-refactoring](./typescript-refactoring.md)
focuses on reshaping existing TypeScript code.
