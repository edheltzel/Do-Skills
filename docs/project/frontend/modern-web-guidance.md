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

Node.js 22+ and npm. A cold cache requires access to the npm registry. Package execution is still remote-code execution; version pinning is not sandboxing. If the CLI is unavailable, report that limitation and consult official platform documentation rather than silently skipping compatibility checks.

## When to reach for it

Type `/modern-web-guidance`, or the agent reaches for it automatically before browser-platform work. Use it for browser features and platform mechanics, including HTML/CSS/DOM inside frameworks. It excludes backend work and tooling-only changes. Search by a focused capability, then retrieve relevant guides:

```bash
npx -y modern-web-guidance@1.0.3 search "responsive container queries" --skill-version 2026_11_26-0b45137d
npx -y modern-web-guidance@1.0.3 retrieve responsive-design
```

Run `legacy-scan` only for explicit broad modernization work. It is a partial scan, not a security audit or proof of accessibility.

## Where it fits

Replaces the retired `do-modern-css` reference. Keep [Design System](./design-system.md) for system rules, [Landing Page](./landing-page.md) and [Redesign](./redesign.md) for design work, and framework skills for framework conventions. They do not need duplicate search instructions.

Each consuming project should declare its actual targets under `## Browser Support` in AGENTS.md. This repository’s website policy does not automatically apply to consuming projects.

The [vendored source](https://github.com/edheltzel/Do-Skills/blob/master/skills/project/frontend/modern-web-guidance/SOURCE.md) records upstream provenance, Apache-2.0 licensing and the update procedure. The root skills lock tracks local snapshot content; npm commands carry the executable version pin.
