# Pattern library

Shared building blocks for every project website. Plain CSS first, so the same classes work in Next.js, Astro or a static page. Rules and reasons live in [`DESIGN.md`](../../DESIGN.md). Open [`design/index.html`](../index.html) to see every pattern rendered.

## Files

| File | What it is |
| --- | --- |
| `tokens.css` | Colour, type, spacing and motion tokens, light and dark. The only file a project re-skins. |
| `patterns.css` | Layout and component classes. No framework, no Tailwind needed. |
| `tailwind.css` | Optional. Imports both files and exposes the colours to Tailwind v4 (`bg-page`, `text-ink`, `border-line`). |
| `react/patterns.tsx` | `SiteHeader`, `Hero`, `Section`, `Cells`, `Closing`, `SiteFooter`, `themeScript` for Next.js. Server components, no client code. |
| `document.css` | Document components: prose, callout, figure, table, code, diff, tabs, steps, file tree, stats. Load after `patterns.css`. |
| `document.ts` | Shared prop types and `blockId` for the document components. |
| `react/document.tsx` | `Doc`, `Callout`, `Figure`, `Table`, `Code`, `Diff`, `Tabs`, `Tab`, `Steps`, `Step`, `FileTree`, `Stats`, `Stat`. Server components, no client code. |
| `astro/*.astro` | The same landing pieces and document components for Astro, using slots. |
| `tabs.js` | Optional module script that turns `poncho-tabs` into a keyboard tablist. Pages work without it. |
| `VERSION` | The Poncho version this copy holds. |

## Adopt in Next.js

1. Copy `design/patterns` into the project, for example to `src/design`.
2. In `globals.css`: `@import "tailwindcss";` then `@import "../design/tailwind.css";`. Without Tailwind, import `tokens.css` and `patterns.css`.
3. Load the two fonts with `next/font` as the variables `--font-words` and `--font-data` on `<html>`.
4. Put `<script dangerouslySetInnerHTML={{ __html: themeScript("<project>-theme") }} />` in `<head>` and `suppressHydrationWarning` on `<html>`.
5. Build the landing page from `react/patterns.tsx` in the order `DESIGN.md` section 5 gives.

## Adopt in Astro

1. Copy `design/patterns` to `src/design`.
2. Import `tokens.css` and `patterns.css` in the base layout frontmatter, or `tailwind.css` from the Tailwind entry file.
3. Load the fonts (Astro fonts API or `@fontsource`) and set `--font-words` and `--font-data` on `:root`.
4. Put `<ThemeScript storageKey="<project>-theme" />` in `<head>`.
5. Build the landing page from `astro/*.astro`.

## Document pages

Docs pages and Muse use the document components. Load `document.css` after `patterns.css` (the Tailwind entry already does). Render on the server: React with `renderToStaticMarkup` or as server components, Astro as usual. For tabs, add `<script type="module" src="/design/patterns/tabs.js"></script>`.

With MDX, render the compiled content as `<Content components={{ Callout, Figure, Table, Code, Diff, Tabs, Tab, Steps, Step, FileTree, Stats, Stat }} />`, importing them from `react/document.tsx`.

Every block root carries `id`, `data-block-id` and `data-block`. Without an `id` prop the id is a hash of the block kind and its own text props, built by `blockSeed` in `document.ts` so React and Astro give the same id. A callout hashes only its tone and title; body content is never hashed. Two untitled callouts with the same tone therefore collide: call `assertUniqueBlockIds(html)` on rendered pages in development and tests, and it throws and asks for an explicit id. Muse always passes explicit ids. A figure with `number` sets the counter, so later figures continue from it.

## Re-skin a project

Change values in `tokens.css` only: the paper and ink pair, `--accent`, and the two font variables. Keep the token names. Never edit `patterns.css` per project; a pattern that needs to change, changes here for everyone.

## Mail Clerk itself

Mail Clerk still runs on `src/app/globals.css`, which these files were extracted from. It has not been switched to import this library yet.
