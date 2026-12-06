---
title: "do-debug: reproduce a failure before any fix"
description: "In Claude Code or Codex, find why something fails and reproduce it before you pick fix, diagnosis only, or rethink. Commits stay with you."
sidebar:
  label: "Debug"
---

# Debug

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-debug
```

```bash
npx skills update do-debug
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/loop/do-debug)

## What it does

`do-debug` finds why something fails, then changes code only after you pick fix, diagnosis only, or rethink. It reproduces the failure before that choice. It does not create a branch, commit, or push.

## Example

```
/do-debug checkout button does nothing after adding a second item to the cart
```

## When to reach for it

Type `/do-debug`, or the agent reaches for it when something fails or runs slowly.

Reach for it for a bug. For a named plan, use [work](./work.md). For a redesign before a cause is known, use [brainstorm](./brainstorm.md).

## The gate

Reproduction comes first: a named check you have run, that fails on this symptom now and will pass once the cause is fixed. Reading the code is not that check.

Then the chain, from trigger to symptom, with a file and line and no gap. That chain is on screen before the gate. The three choices are fix, diagnosis only, and rethink. Rethink loads [brainstorm](./brainstorm.md) and this skill ends. Diagnosis only stops after the summary. Fix writes a regression test that fails for this cause, applies the smallest change that removes it, and re-runs the check.

## Tracing the cause

The trace runs backward from the symptom to the first place valid state became invalid, using observed values, not assumed ones. It holds one hypothesis at a time, each with a `file:line` and one observation behind it. A failed fix rules that hypothesis out before the next try. After three failed fixes, or three hypotheses with no confirmation, it stops and says the cause was wrong rather than guessing further.

If it cannot build a reproduction, it says what it tried and what is missing, and asks. Your uncommitted work stays as it is; it is never stashed or committed. Credentials, tokens, and connection strings are redacted as `<REDACTED>` in commands, files, and the summary.

After a fix, it runs [simplify](../core/simplify.md) and [adversarial-review](../core/adversarial-review.md) on the fix diff, unless the fix is one line or test-only. The summary always names the cause, what changed, the check that now passes, and what it did not change.

## It's working if

- A check failed on the symptom before any edit.
- The chain names a file and line, with no gap.
- The regression test failed before the fix and passes after.
- Nothing was branched, committed, or pushed from this skill.

## Where it fits

This is a way into Build, not a separate loop. A verified fix offers [commit](../workflow/commit.md). A fix that grew into a feature offers [work](./work.md). Rethink hands off to [brainstorm](./brainstorm.md).
