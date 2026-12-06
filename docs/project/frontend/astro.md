---
title: "do-astro: Astro agent skill for Claude Code"
description: "Steers pages, components, CLI, adapters, and layout in an Astro project, with docs.astro.build as the API source. Use it for Astro work in Claude Code."
sidebar:
  label: "Astro"
---

# Astro

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-astro
```

```bash
npx skills update do-astro
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/project/frontend/do-astro)

## What it does

`astro` steers work in an Astro project — pages, components, CLI, adapters, and
project layout. The defining constraint is that [docs.astro.build](https://docs.astro.build)
is the API source of truth: this skill is a map of file locations, commands, and
workflows, not a copy of the docs.

## Example

```
/do-astro add a blog index page that lists posts from a content collection
```

## When to reach for it

Type `/do-astro`, or the agent reaches for it when you mention `.astro` files,
Astro config, SSG, islands, content collections, or deploying an Astro site.

Reach for it while building or deploying with Astro. For CSS techniques inside
those pages, use [Modern Web Guidance](./modern-web-guidance.md). For reusable UI components and
tokens, use [design-system](./design-system.md). For a frontend review pass, use
[review-frontend](./review-frontend.md).

## The map it keeps

- **Where files go.** `src/pages` is required and is the router. Components,
  layouts, and styles are convention. `public/` is copied as-is.
- **CLI.** `dev`, `build`, `check`, `add`, `sync` — re-run after plugin changes.
- **Adapters.** `astro add` for Node, Cloudflare, Netlify, or Vercel, then
  `check` and `build` before deploy.
- **Config.** The CLI looks for `astro.config.js`, `.mjs`, `.cjs`, or `.ts` in
  the project root; `--config` points elsewhere. Set `site` to the deployed URL,
  since Astro uses it for sitemaps and canonical URLs.

## Pages, components, deploys

A new page is a file in `src/pages/`, and its filename becomes the route. A
component reads its inputs from `Astro.props`. An adapter turns on on-demand
rendering for a server, serverless, or edge host.

The deploy workflow runs in a fixed order: add the adapter, run `npx astro check`
to catch type and configuration errors, run `npx astro build`, and confirm the
output folder (such as `dist/`) exists and is not empty. Only then does it deploy,
following that adapter's documentation. `npx astro sync` regenerates the
TypeScript types for Astro modules after a plugin change.

## It's working if

- New pages land under `src/pages/` and new components under `src/components/`.
- Config and API usage match current docs.astro.build, not remembered APIs.
- A deploy path runs `astro add`, `astro check`, and `astro build` in that order.

## Where it fits

A reach-for-it-anytime standalone for Astro apps, sitting with the other
frontend craft skills. Adapted from
[astrolicious/agent-skills](https://github.com/astrolicious/agent-skills) under MIT.
