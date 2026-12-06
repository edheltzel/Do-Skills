# Technical, on-page and schema findings

Date: 2026-12-06. Crawled all 81 URLs in /sitemap-0.xml.

Scores: Technical 80/100, On-page 35/100, Schema 45/100.

## What works
- All 81 sitemap URLs return 200; sitemap index linked from robots.txt; no noindex.
- robots.txt allows every crawler (`site/src/pages/robots.txt.ts`), HSTS on, `frame-ancestors 'none'`.
- Every page has a canonical, an og:image and JSON-LD.
- llms.txt, llms-full.txt and per-page markdown alternates exist.

## Findings
- **Critical. 79 of 81 pages share one meta description**: "A curated set of skills for coding agents: a loop from idea to pull request, plus..." Docs pages have no frontmatter, so the site default is used. Fix: give each page in `docs/` a `description` frontmatter (read by `site/src/pages/[...slug].astro`), and make `.agents/writing-docs.md` require it.
- **High. Titles are pet names, not search terms**: "LFG | Do Skills", "Art | Do Skills", "Simplify | Do Skills". Nobody searches "LFG". Fix: `title` frontmatter like "do-it: Claude Code skill from idea to pull request".
- **High. Homepage title and H1 miss the head terms** ("agent skills", "Claude Code", "SKILL.md"): title "Do Skills: skills for coding agents", H1 "Install the loop. Then add your stack." (`site/src/pages/index.astro`).
- **Medium. 79 pages have two H1s**: the layout H1 and the markdown `# Title`. Fix: demote the markdown H1 in the docs render or drop it from the layout.
- **Medium. `/project/frontend/modern-css/` is in the sitemap but canonicalises to `/project/frontend/modern-web-guidance/`**, and both carry the title "Modern Web Guidance". Fix: redirect it in `site/public/_redirects` and drop it from the sitemap.
- **Low. Two pages titled "Docs | Do Skills"** (`/docs/` and `/global/workflow/docs/`). Fix: rename the do-docs page.
- **Medium. Schema is minimal**: WebSite on home, WebPage on docs; no author, dateModified, BreadcrumbList, SoftwareSourceCode or HowTo. Fix in `site/src/layouts/BaseLayout.astro`.
