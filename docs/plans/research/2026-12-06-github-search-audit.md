# GitHub search audit: Do-Skills

As of 6 December 2026. Scope is GitHub repository search and topic pages for people looking for agent skills, Claude Code skills, Codex skills, Cursor skills, `SKILL.md`, and coding-agent workflows. The public site audit is a separate document; this one is only the GitHub repo listing.

## How GitHub ranks a repo

GitHub does not publish weights. Official docs (REST search, 2026) say the default order is best match: "multiple factors" with no published formula. What is searchable is documented.

| Surface | What the docs say | What to do |
|---|---|---|
| Default repo search | Matches **name, description, and topics only**. README is ignored unless the query uses `in:readme`. | Put the search words in the About description and in topics. |
| Sort options | Relevance (default), stars, forks, recently updated. | Stars dominate the "popular" view. A 2-star repo will not outrank 100k-star packs on a stars sort. Recency is the lever a small repo can move. |
| Topics | Up to 20. Lowercase letters, numbers, hyphens. Clicking a topic opens `github.com/topics/<slug>`. | Use slugs that already have a topic page and that the repo actually is. |
| About | Short description plus website, set from the gear next to About. | This is the line search and social cards quote. |
| Social preview | PNG/JPG/GIF, under 1 MB, 1280×640 recommended. Settings → Social preview. No API. | Upload a branded card; otherwise shares show the owner avatar. |
| Releases | A latest release signals a maintained project and feeds the "recently updated" story. | Cut one only when the release process says the tree has earned a version. |
| `CITATION.cff` | Root file on the default branch adds "Cite this repository" (APA and BibTeX). | Useful for a library people reference. Not a search signal. |
| `FUNDING.yml` | Sponsor button. Needs a real funding URL. | Skip when there is nothing to link. |
| Discussions | Optional Q&A surface, separate from issues. | Off is fine for a 2-star personal catalog. |

Sources: [Searching for repositories](https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories), [Sorting search results](https://docs.github.com/en/search-github/getting-started-with-searching-on-github/sorting-search-results), [Topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics), [Social preview](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview), [CITATION files](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-citation-files), [Discussions](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/enabling-or-disabling-github-discussions-for-a-repository).

## Scores (before this change)

0 is missing, 5 is what the popular skill repos do. Stars are a fact, not a writing problem, so they are scored separately.

| Signal | Score | Evidence |
|---|---|---|
| Name | 4 | `Do-Skills` contains "Skills". It does not contain "agent" or "claude". Renaming a public repo breaks install URLs, so leave it. |
| Description | 4 | Already names Claude Code, Codex, Cursor, and coding-agent workflows (137 chars). Missing Pi, which the README treats as a first-class agent. |
| Topics | 3 | 18 of 20 used. Good slugs (`agent-skills` 54k repos, `claude-code-skills`, `codex-skills`, `cursor-skills`, `skill-md`). Two slots free. `astro` and `typescript` describe two groups, not the repo. No `pi` slug. |
| README first screen | 1 | ASCII art, a warning, and "New here?" come before the H1. The H1 is "Do Skills". The pitch is "a collection of skills I've curated" and calls the repo "my temporary solution". No badges, no one-line repo install, search words buried. |
| Homepage | 5 | `https://doskills.edheltzel.codes` is set. |
| Social preview | 0 | `og:image` is the default `opengraph.githubassets.com` card. |
| License badge | 2 | WTFPL is present. GitHub shows it as "Other" (`NOASSERTION`), so a badge has to say WTFPL itself. |
| Releases | 4 | `v0.3.2` on 3 Dec 2026. One commit since (`feat(site): target agent skill searches`). |
| Citation | 0 | No `CITATION.cff`. None of the comparison repos ship one either. |
| Discussions | n/a | Off. Half the comparison set leaves them off. Not worth turning on at 2 stars. |
| Stars | 1 | 2 stars, 0 forks. This caps stars-sort rank no matter how good the copy is. |

## Comparison

Pulled 6 Dec 2026 with `gh search repos` (`agent skills`, `claude code skills`, `codex skills`, `SKILL.md`, `cursor skills`) and `gh repo view --json`. Star counts move daily.

| Repo | Stars | Description pattern | Topics | README first screen | Homepage | Discussions | Release |
|---|---|---|---|---|---|---|---|
| obra/superpowers | 333,668 | "agentic skills framework" | skills, ai, coding, sdlc | H1, one-paragraph job, then per-agent install | none | off | v7.0.2 |
| anthropics/skills | 205,004 | "Public repository for Agent Skills" | agent-skills | skills.sh badge, then what a skill is | none | on | none |
| addyosmani/agent-skills | 122,982 | "Production-grade engineering skills for AI coding agents." | agent-skills, claude-code, cursor, codex, skills | Bold job line, hero image, `npx skills add` | skills.addy.ie | off | 0.6.19 |
| K-Dense-AI/scientific-agent-skills | 59,729 | Names Cursor, Claude Code, Codex, Pi, Antigravity, and "Agent Skills" | agent-skills + science | Count, agents, standard | arxiv | off | v2.72.0 |
| sickn33/agentic-awesome-skills | 50,920 | "3,000+ … Claude Code, Codex, Cursor and Gemini CLI" | 20, one per agent | Job line, agent badges, latest release | aaskills.tech | on | v21.11.0 |
| wshobson/agents | 43,269 | Names Claude Code, Codex CLI, Cursor, Copilot, Pi | 20, includes pi-coding-agent | Plugin pitch | sethhobson.com | on | none |
| vercel-labs/skills | 42,542 | "The open agent skills tool - npx skills" | (the CLI itself) | Install command is the product | none | - | - |
| github/awesome-copilot | 41,877 | "instructions, agents, skills" | agent-skills, agents | Community list | awesome-copilot.github.com | on | none |
| alirezarezvani/claude-skills | 30,966 | Leads with "Claude Code skills & agent skills", then the agent list | 20, claude-code-skills, codex-skills, cursor-skills | Count + agent list | medium | on | v2.14.20 |
| composio-community/awesome-codex-skills | 17,528 | "curated list of practical Codex skills" | codex, codex-skills, awesome | List pitch | none | off | none |
| edheltzel/Do-Skills | 2 | Names Claude Code, Codex, Cursor | 18, no pi slug | Personal collection, warning first | doskills.edheltzel.codes | off | v0.3.2 |

What the top repos share, and what they do not:

- The description is one sentence that names the agents and the job. Short beats a paragraph (`addyosmani`, `anthropics`). The long ones (`wshobson`, `alirezarezvani`, `K-Dense`) spend the extra words on the agent list, because that list is the search query.
- Topics are agent slugs that already have topic pages: `agent-skills`, `claude-code`, `claude-code-skills`, `codex-skills`, `cursor-skills`. Packs that support Pi use `pi-coding-agent` (2,132 repos). Nobody spends a topic on a side technology unless that is the repo.
- The README opens with the job, a copyable `npx skills add <owner>/<repo>`, and a badge row (skills.sh on `anthropics/skills`, license and agent badges on `sickn33`). Personal voice and caveats come later.
- A homepage is common once a docs site exists. Discussions and `CITATION.cff` are not. Releases are common but not universal.
- Stars, not prose, decide the stars sort. Copy only decides whether a relevance search can see the repo at all.

## Prioritized fixes

1. **README first screen.** Lead with the search words (agent skills for Claude Code, Codex, Cursor, Pi), one install line (`npx skills add edheltzel/Do-Skills`), badges (skills.sh, license, release), the site link, and a short what's-inside. Keep the warning, but under that. Drop "temporary solution" and "personal collection" from the first screen. Provenance stays in Attributions.
2. **Topics, fill the two free slots.** Add `pi-coding-agent` (the README already installs for Pi; 2,132 repos on the topic). Add `awesome` (20,972 repos; this is a curated catalog). Leave `astro` and `typescript`: they match real groups and removing them drops queries those groups can win. Skip `skills-sh` (1,429, mostly the CLI) and `coding-agent-skills` (28 repos).
3. **Description.** Add Pi so the About line matches the agents the repo actually supports. Stay under 350 characters.
4. **Social preview.** Commit a 1280×640 card and upload it. GitHub has no API for this.
5. **`CITATION.cff`.** Add it. The comparison set does not, so this is a small trust extra (a Cite button), not a ranking fix. No `FUNDING.yml`: there is no funding URL, and inventing one would be wrong.
6. **Release.** Do not cut one. `.github/workflows/release.yml` publishes on a pushed `v*` tag after the site builds. `v0.3.2` (3 Dec) already covers the tree except one site commit, which is not a skills release. Tagging to chase "recently updated" would ship an empty version.
7. **Discussions.** Leave off. Issues are on; a second empty forum does not help search.

Off-site work (skills.sh telemetry, directory submissions, Awesome lists) is out of scope here. It is listed in the earlier discovery note and needs a person to submit.
