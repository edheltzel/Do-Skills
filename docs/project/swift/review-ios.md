---
title: "do-review-ios: review changed Swift files"
description: "Reviews changed Swift files: runs SwiftLint, detects the Apple frameworks used, then loads those reviews. In Claude Code an empty scope invents nothing."
sidebar:
  label: "iOS code review"
---

# iOS code review

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-review-ios
```

```bash
npx skills update do-review-ios
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/project/swift/do-review-ios)

## What it does

`review-ios` reviews changed Swift files as one orchestrator: it records scope,
runs SwiftLint first, detects which Apple frameworks the diff actually uses, then
loads those review siblings as references. The defining constraint is that
siblings stay references — SwiftUI, SwiftData, Combine, and the rest are not
extra registered skills. Empty scope stops with no issues; it will not invent
findings.

## Example

```
/do-review-ios --parallel review the Swift changes I committed on this branch before I push
```

## When to reach for it

You invoke this by typing `/do-review-ios` — the agent won't reach for it on its
own (`disable-model-invocation: true`).

Reach for it on a pre-PR or pre-push pass over `.swift` changes. For an
end-of-session polish of Swift you already wrote, use
[cleanup-swift](./cleanup-swift.md). For a stack-agnostic correctness lens, use
[adversarial-review](../../global/core/adversarial-review.md).

## Detect, then load

Always loads `swift-code-review` and `swiftui-code-review`. Then loads a sibling
only when the diff shows it: SwiftData, Swift Testing, Combine, URLSession,
CloudKit, WidgetKit, App Intents, HealthKit, WatchKit, animation.

`--parallel` fans one subagent per detected area when the harness supports it.
Sequential output is the same. Do not re-flag what SwiftLint already owns.

## Before it flags anything

SwiftLint's configuration is the authority on style, so the review only flags what a linter cannot catch: semantic and architectural problems. Before it reports an issue, it checks code comments for intentional patterns such as `// MARK:`, weighs Apple framework idioms that look wrong in generic code, and traces async code paths before it claims missing error handling or a race. It also checks for Swift 6 strict concurrency issues.

## The report

Every issue comes in one pass, numbered in one sequence, with a `FILE:LINE`, the issue, why it matters, and the fix. Findings sort into Critical, Major, Minor, and Informational, then good patterns to keep and a verdict. Only Critical and Major block the verdict. A request for net-new code is Informational. A re-review only checks the earlier findings. Before approval, `swift build`, `swiftlint lint`, and `swift test` (when tests exist) must pass.

## It's working if

- No Swift files in scope produces one line and no Issues.
- Findings cite file and line from the opened source, not diff-only context.
- Style that SwiftLint already passed is not repeated.

## Where it fits

A user-invoked stack review, not a cleanup pass. The other orchestrators are
[review-frontend](../frontend/review-frontend.md) and
[backend](../backend/backend.md).
