# AI search readiness findings

Date: 2026-12-06. Score: 62/100.

Summary: AI Search Readiness is 62/100. Crawlers are allowed and the docs are server-rendered with llms.txt, llms-full.txt, per-page markdown, ARD, and WebMCP, but the homepage markdown alternate is a stub and the brand exists only as the GitHub repo.

AI Search Readiness: 62/100. Weights: Citability 58 (25%), Structural readability 78 (20%), Multi-modal 48 (15%), Authority and brand 32 (20%), Technical accessibility 82 (20%). Platform estimates, not live citations: Google AI Overviews 55, ChatGPT Search 70, Perplexity 68, Bing Copilot 58.

Crawler access. `https://doskills.edheltzel.codes/robots.txt` is 200, 139 bytes, from `site/src/pages/robots.txt.ts:6-17`. One group: `User-agent: *`, `Content-Signal: ai-train=yes, search=yes, ai-input=yes`, `Allow: /`, sitemap `sitemap-index.xml`. No bot is blocked. OAI-SearchBot (ChatGPT Search), Claude-SearchBot (Claude search), and PerplexityBot (Perplexity index) are allowed only by the wildcard, not named. Googlebot covers Search and AI Overviews. GPTBot, ClaudeBot, Google-Extended, and Applebot-Extended are training (plus grounding for Google-Extended), also allowed, and are not evidence about search citability. No RSL 1.0 file: `/.well-known/rsl.json` is 404.

Discovery. `/llms.txt` is 200 and 377 bytes: title, one blurb, a pointer to llms-full.txt, and two links (Global, Project). `/llms-full.txt` is 200 and 267021 bytes of concatenated skill pages with source and markdown URLs. `/global/llms.txt` lists sections, not skills. `/index.md` is 200, `text/markdown`, 377 bytes, and is the same body as `/llms.txt`, not the homepage. `/.well-known/ard.json` is 200, spec 1.0, 888 bytes, two entries (llms.txt and `/index.md` labeled "Do Skills overview"); the homepage sends `Link: rel="ard"`. Missing (404): `/ai-catalog.json`, `/.well-known/ai-plugin.json`, `/.well-known/api-catalog`, `/.well-known/mcp.json`, `/.well-known/agent-skills/index.json`. Sitemap index is present.

Agent accessibility. Docs HTML is complete on first response. Install page (`/global/start/install/`) has a skip link, `aside[aria-label="For AI agents"]` from `site/src/components/AgentDirective.astro:14`, breadcrumbs, h1, and a TOC nav. Search is a real combobox plus Pagefind. WebMCP meta is mounted by `site/src/components/WebMCP.astro:6-23` from `site/src/layouts/BaseLayout.astro:72`. `/global/start/install/index.md` is a real 3929-byte markdown alternate. The homepage is also server HTML (commands, six steps, counts 87/46/41/14, canvas `aria-hidden`) but uses a different layout: no AgentDirective, no WebMCP, and its markdown alternate is the stub index. `/docs/` has no markdown alternate. JSON-LD is WebSite on the home page and WebPage on docs, with no dateModified, author, or HowTo.

Citability. The install page answers in the first lines: a skill is a SKILL.md file, a harness is Claude Code, Codex, Pi, Cursor, or Empryo. Skill blocks inside llms-full.txt open with `npx skills add` and What it does. The homepage H1 is "Install the loop. Then add your stack." and `/docs/` H1 is "Docs", so neither gives a liftable definition of agent skills. Titles and meta descriptions do not use "Claude Code skills" or "SKILL.md" except the homepage title "Do Skills: skills for coding agents".

Brand mentions, DuckDuckGo HTML, 2026-12-06. `"Do Skills" edheltzel`: no results. `"Do-Skills" "agent skills" edheltzel`: only github.com/edheltzel/Do-Skills, described as "My personal collection of Agent Skills". Wikipedia: no page. Reddit: not measured (bot challenge); no corroborating hit elsewhere. YouTube and LinkedIn: not in the result set. On-site, the footer names Ed Heltzel, with no Person schema and no sameAs.

Findings that should be in `doskills.edheltzel.codes-audit/findings/geo.md`:

1. High. `/index.md` duplicates `/llms.txt` while ARD and the homepage `Link` header treat it as the overview. Fix: emit real homepage markdown from the landing source under `site/src`.
2. High. No 120–160 word definition naming SKILL.md, Claude Code, Codex, and Cursor in the first 60 words of `/` or `/docs/`. Fix: add that lead on the landing page; retitle `docs/global/start/install.md` and give it a unique description.
3. High. The brand is only the GitHub repo. Fix: set the repo homepage to the docs host, align the description with the site tagline, add Person `sameAs`, and publish one off-site mention (YouTube matters most).
4. Medium. llms.txt never lists a skill. Fix: one bullet per skill in the Nimbus llms generator under `site/`.
5. Medium. No dates or specific schema. Fix: pass `lastUpdated` (`BaseLayout.astro:30`) into `dateModified`, HowTo on the install page, SoftwareSourceCode for the repo.
6. Low. Landing page omits AgentDirective and WebMCP. Fix only if homepage search for agents is wanted.
7. Low. No RSL file. Content-Signal already says yes. Optional.


