---
title: "modern-web-guidance: browser platform guides"
description: "Searches vendored browser-platform guides before HTML, CSS, and client-side JavaScript work. Check current support data against your browser targets."
sidebar:
  label: "Modern Web Guidance"
---

# Modern Web Guidance

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=modern-web-guidance
```

```bash
npx skills update modern-web-guidance
```

[Source](https://developer.chrome.com/docs/modern-web-guidance)

## What it does

Searches and retrieves Google’s modern browser-platform guides before HTML, CSS and client-side JavaScript work. Coverage includes native components, forms, accessibility, performance, security and browser compatibility.

The skill is a vendored upstream snapshot with an exact npm package version, not a promise of continuously refreshed advice. Check current official support data against the project’s browser targets before choosing a feature or fallback.

## Prerequisites

Upstream sends anonymous usage telemetry to Google when online, including the agent-generated search queries. This distribution prefixes every command with `DISABLE_TELEMETRY=1`, so nothing is sent unless you opt in by removing it. See [Google’s telemetry notice](https://github.com/GoogleChrome/modern-web-guidance#-telemetry--privacy).


Node.js 22+ and npm. A cold cache requires access to the npm registry. Package execution is still remote-code execution; version pinning is not sandboxing. If the CLI is unavailable, report that limitation and consult official platform documentation rather than silently skipping compatibility checks.

## When to reach for it

Type `/modern-web-guidance`, or the agent reaches for it automatically before browser-platform work. Use it for browser features and platform mechanics, including HTML/CSS/DOM inside frameworks. It excludes backend work and tooling-only changes. Search by a focused capability, then retrieve relevant guides:

```bash
DISABLE_TELEMETRY=1 npx -y modern-web-guidance@1.0.3 search "responsive container queries" --skill-version 2026_11_26-0b45137d
DISABLE_TELEMETRY=1 npx -y modern-web-guidance@1.0.3 retrieve responsive-design
```

Run `legacy-scan` only for explicit broad modernization work. It is a partial scan, not a security audit or proof of accessibility.

Use the pinned version for every command, including ones a retrieved guide suggests with `@latest`.

## Upgrading from do-modern-css

`npx skills update` does not swap the retired skill. Use the same scope for both steps (add `-g` for a global install).

1. Install the replacement:

   ```bash
   npx skills add edheltzel/Do-Skills --skill=modern-web-guidance
   ```

2. Confirm `modern-web-guidance` is listed for every agent that has `do-modern-css`, in the same scope you are about to remove from: `npx skills list` for a project install, `npx skills list -g` for a global one. A copy in the other scope does not count.
3. Only then remove the old skill:

   ```bash
   npx skills remove do-modern-css
   ```

## Where it fits

Replaces the retired `do-modern-css` reference. Keep [Design System](./design-system.md) for system rules, [Landing Page](./landing-page.md) and [Redesign](./redesign.md) for design work, and framework skills for framework conventions. They do not need duplicate search instructions.

Each consuming project should declare its actual targets under `## Browser Support` in AGENTS.md. This repository’s website policy does not automatically apply to consuming projects.

The [vendored source](https://github.com/edheltzel/Do-Skills/blob/master/skills/project/frontend/modern-web-guidance/SOURCE.md) records upstream provenance, Apache-2.0 licensing and the update procedure. The root skills lock tracks local snapshot content; npm commands carry the executable version pin.
