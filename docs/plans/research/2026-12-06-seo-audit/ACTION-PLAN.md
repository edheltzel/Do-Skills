# Action plan: doskills.edheltzel.codes

Date: 2026-12-06

## Phase 1: Critical Fixes (Week 1)

- [x] Set GitHub About: description, homepage https://doskills.edheltzel.codes, 18 topics (findings/discovery.md) (done: set 2026-12-06)
- [x] Homepage title, H1, intro and description lead with 'agent skills for Claude Code, Codex and Cursor' (site/src/pages/index.astro, site/src/site.js, site/astro.config.ts) (done: PR #87)
- [x] Give every docs page a unique title and description in frontmatter, and require it in .agents/writing-docs.md (done: PR #87)
- [ ] Rewrite the README first screen around the claim and the npx skills install

## Phase 2: High-Impact Improvements (Weeks 2-3)

- [x] Add 'What are agent skills?' page and retitle /docs/ as the agent skills catalog with one-line descriptions (done: PR #87)
- [x] Fix the double H1 on 79 pages; redirect /project/frontend/modern-css/ and drop it from the sitemap; rename the second 'Docs' page (done: PR #87)
- [ ] Add a HowTo (install) JSON-LD in BaseLayout.astro (author, dateModified, BreadcrumbList and SoftwareSourceCode done in PR #87)
- [ ] List every skill in llms.txt; give the homepage a real index.md
- [ ] Add an about page naming the author and which skills are vendored

## Phase 3: Content & Authority (Month 2)

- [ ] Share the npx skills add install link so skills.sh picks up installs; add the skills.sh badge
- [ ] Submit the strongest single skill to AgenticSkills and Skills Directory, then VoltAgent and Composio lists once installs exist
- [ ] Expand the 13 pages under 300 words from their SKILL.md; move Quickstart below 'What it does'
- [ ] Publish one off-site piece (blog or YouTube walkthrough of the loop)

## Phase 4: Monitoring & Iteration (Ongoing)

- [ ] Add Google Search Console and Bing Webmaster Tools; submit sitemap-index.xml
- [ ] Measure LCP, INP, CLS with Lighthouse or a PSI key (quota blocked this run)
- [ ] Apply to Awesome Claude Code after 14 days of active development or 100 stars
