# Do Skills

Agent skills for Claude Code, Codex, Cursor, and Pi. 90 curated `SKILL.md` workflows for planning, coding, review, GitHub, design, and project stacks. Install the set, or one skill.

[![skills.sh](https://skills.sh/b/edheltzel/Do-Skills)](https://skills.sh/edheltzel/Do-Skills)
[![License: WTFPL](https://img.shields.io/badge/license-WTFPL-blue.svg)](./LICENSE)
[![Release](https://img.shields.io/github/v/release/edheltzel/Do-Skills)](https://github.com/edheltzel/Do-Skills/releases/latest)
[![Docs](https://img.shields.io/badge/docs-doskills.edheltzel.codes-f5a524)](https://doskills.edheltzel.codes/docs/)

```bash
npx skills add edheltzel/Do-Skills
```

Works with Claude Code, Codex, Cursor, Pi, and Empryo. Needs Node.js 22+. Browse the [skill docs](https://doskills.edheltzel.codes/docs/), the [install guide](./docs/global/start/install.md), and the [glossary](./docs/global/start/glossary.md).

**What's inside.** Global skills install once per machine (`-g`) and help in any repo: core review and reasoning, the idea-to-PR loop, git and GitHub workflow, agent operations, and illustrations. Project skills install into a repo that uses that stack: TypeScript, frontend, design, Swift, backend, tooling, and marketing. Original skills use the `do-` prefix. Vendored skills keep their upstream name and license; see [Attributions](#attributions).

> [!WARNING]
> Skills are instructions your agent follows, so read a skill's `SKILL.md` before installing it.

## New here?

1. Install [Ducky](./docs/global/core/ducky.md) in your project: `npx skills add edheltzel/Do-Skills --skill=do-ducky`
2. Open your agent in the same project. Use `/do-ducky` in Claude Code or Cursor, `$do-ducky` in Codex, or `/skill:do-ducky` in Pi. Follow the command with: “My test passes locally but fails in CI. Help me think it through.”
3. Read the [install guide](./docs/global/start/install.md).

Maintaining or adding skills? See [Managing skills](./CONTRIBUTING.md#managing-skills). For site development, see [site/README.md](./site/README.md).

## Installation

To keep this easy, I use [Skills.sh](https://skills.sh) for installation and updates.

Skills are split by install scope. **Global** skills help in any repo; install them once per machine. **Project** skills only pay off when a project uses that stack; install them into the project.

`-g` means global: the skills install once per machine and every repo can use them. Without `-g`, skills install into the current project only.

```bash
# every global skill, once per machine
npx skills add https://github.com/edheltzel/Do-Skills/tree/master/skills/global -g -y

# one stack, from inside a project (TypeScript projects add the shared typescript group)
npx skills add https://github.com/edheltzel/Do-Skills/tree/master/skills/project/typescript -y
npx skills add https://github.com/edheltzel/Do-Skills/tree/master/skills/project/frontend -y
```

For example, in a React or Astro site, run the two `typescript` and `frontend` commands from the site's root.

To install a specific skill, use its exact listed name. Original skills carry the `do-` prefix. Vendored skills such as `anatomy` and `modern-web-guidance` keep their upstream names; Ubersuggest marketing skills carry `uber-`:

```bash
npx skills add edheltzel/Do-Skills --skill=<skill-name>
```

To install for specific agents, add `-a claude-code` or `-a claude-code -a pi`.

`-y` skips the questions. Add `--list` instead to see what a group holds without installing it.

Update everything global: `npx skills update -g -y`. To get skills added to a group since then, run its install command again. Remove one: `npx skills remove <skill>`, with `-g` if it is global.

If you use the same skills on several machines, include them in your [GAP](./docs/global/start/glossary.md#gap) distro.
Pick skills by name with `gap add` using the names in [`gap-utility.toml`](./gap-utility.toml).

## Available Skills

Skills are grouped by scope, then by group. The root table is an index; each scope and group README lists its skills.

Names carry a `do-` prefix so they do not collide with a harness command (`/simplify` vs `/do-simplify`). `anatomy` keeps its upstream name so its documented command still works. The Ubersuggest marketing skills carry `uber-` to mark that they need the Ubersuggest connection.

PR and council skills adapt [tstack](https://github.com/t3dotgg/tstack) (MIT), snapshot `1085050f3baed1ac724caa4a8166145fb2ac88af`.

We also use our own [PStack plugin](https://github.com/edheltzel/PStack-for-OMP) for pstack tools (`ps-how`, `ps-why`, `ps-bro`, `ps-unslop`, and the rest). Install it alongside these skills. This repo duplicates only `do-no-comments`, a harness-neutral copy of `ps-no-comments`.

<!-- skills-start -->

### [Global](./skills/global/)

Useful in any repo, or none. Install once per machine with `-g`.

| Group | Skills | Coverage | Skill names |
|-------|--------|----------|-------------|
| [Core](./skills/global/core/) | 15 | Stack-agnostic foundations - review lenses, reasoning, rubber-duck thinking, teaching, testing, simplification, agent-legible repos, comments, design patterns, skill authoring, and AI-writing cleanup. | `do-adversarial-review`, `do-agent-docs`, `do-architecture-md`, `do-behavioral-testing`, `do-code-comments`, `do-council`, `do-design-patterns-gof`, `do-ducky`, `do-first-principles`, `do-humanize`, `do-no-comments`, `do-redteam`, `do-simplify`, `do-skill-craft`, `do-teach-me` |
| [Loop](./skills/global/loop/) | 6 | The idea-to-PR loop - brainstorm, plan, plan review, work, debug, and the do-it (LFG) runner. Ships through do-commit in Workflow. | `do-brainstorm`, `do-debug`, `do-doc-review`, `do-it`, `do-plan`, `do-work` |
| [Workflow](./skills/global/workflow/) | 16 | Shipping and collaboration - commits, PR babysitting, review and triage, GitHub projects and stacks, safe PR workflow, worktrees, todo.txt tasks, docs, and technical writing. | `do-commit`, `do-docs`, `do-gh-pm`, `do-gh-stack`, `do-git-pr-babysit`, `do-git-pr-comment`, `do-git-pr-modernize`, `do-git-pr-review`, `do-git-pr-review-triage`, `do-git-pr-takeover`, `do-git-safe-pr-workflow`, `do-git-worktree`, `do-pr-description`, `do-readme-update`, `do-tech-writing`, `do-todo` |
| [Operations](./skills/global/operations/) | 7 | Operating AI agents - delegation, handoffs, result reports, prompt audits, project status check-ins, and skill drift repair. | `do-bitter-pill`, `do-cleanup`, `do-delegation`, `do-handoff`, `do-regroup`, `do-skill-drift`, `do-tldr` |
| [Content](./skills/global/content/) | 5 | Audience-facing media - illustrations, diagrams, isometric explainer figures, recipe diagrams, images, and visual explanations. | `anatomy`, `do-art`, `do-illo`, `do-recipe-diagrams`, `do-show-me` |

### [Project](./skills/project/)

Pay off only when a project uses that stack or product. Install into the project.

| Group | Skills | Coverage | Skill names |
|-------|--------|----------|-------------|
| [TypeScript](./skills/project/typescript/) | 4 | Language-wide TypeScript - standards, refactoring, and type-driven design. Install alongside frontend, backend, or tooling. | `do-parse-dont-validate`, `do-ts-standards`, `do-typescript-refactoring`, `do-write-typescript` |
| [Frontend](./skills/project/frontend/) | 15 | Web frontend - Astro, CSS, React effects, design systems and their migration, tokens, component docs, landing pages, redesign audits, UI and code review, UX flows, and cleanup. | `do-astro`, `do-build-design-system`, `do-cleanup-web`, `do-component-docs`, `do-design-system`, `do-design-system-boss`, `do-landing-page`, `do-migrate-design-system`, `do-no-use-effect`, `do-redesign`, `do-review-frontend`, `do-token-mapping`, `do-ui-review`, `do-ux-flow-plan`, `modern-web-guidance` |
| [Design](./skills/project/design/) | 4 | Brand and media design - your own fonts, logos, motion graphics videos, and editorial diagrams. | `do-diagram-design`, `do-make-font`, `do-make-logo`, `do-make-motion` |
| [Backend](./skills/project/backend/) | 1 | Backend engineering - Effect (TypeScript) services and code, and review for Effect, Go, Python, and Rust. | `do-backend` |
| [Tooling](./skills/project/tooling/) | 3 | CLIs and lightweight tools - TypeScript CLI scaffolding, zero-dependency patterns, and performance profiling. | `do-create-cli`, `do-lean-ts-patterns`, `do-perf` |
| [Swift](./skills/project/swift/) | 4 | Swift and Apple platforms - macOS desktop apps, new Mac app scaffolds, iOS review, and cleanup. | `do-cleanup-swift`, `do-macos-swift-desktop`, `do-new-mac-app`, `do-review-ios` |
| [Marketing](./skills/project/marketing/) | 10 | Marketing - do-gtm for go-to-market strategy (positioning, launches, conversion, retention), plus uber- SEO skills on the Ubersuggest MCP: keyword research, site audits, competitors, content briefs, AI visibility, and action plans. | `do-gtm`, `uber-ai-visibility`, `uber-competitor-analysis`, `uber-content-brief`, `uber-content-demand-finder`, `uber-keyword-research`, `uber-project-setup`, `uber-seo-action-plan`, `uber-seo-foundations`, `uber-site-audit` |

<!-- skills-end -->

## The loop (LFG)

LFG means "Let's go". One loop takes a change from idea to merged PR. Every step ends by naming the
next one; pick it, pick another, or stop. `/do-it` runs the loop for you.
Shape and Build live in [Loop](./skills/global/loop/); Ship and Respond use
[Workflow](./skills/global/workflow/) and the review lenses in [Core](./skills/global/core/),
so install the whole global set.

The website shows the six main steps in order: brainstorm, plan, work, simplify, adversarial review, commit. The diagram below adds the side paths: plan review before the build, PR watching after the commit, review comments that loop back to the build, and `do-debug`, which starts a bug fix and joins the loop at Build.

```mermaid
flowchart LR
  subgraph Shape
    B[do-brainstorm] --> P[do-plan] --> D[do-doc-review]
  end
  subgraph Build
    W[do-work] --> S[do-simplify] --> R[do-adversarial-review]
  end
  subgraph Ship
    C[do-commit] --> U[Publish] --> K[do-git-pr-babysit] --> L[do-commit land]
  end
  subgraph Respond
    T[do-git-pr-review-triage] --> M[do-git-pr-comment]
  end
  D -->|you approve the plan in Muse or Empryo| W
  R --> C
  K -->|review comments| T
  T -->|accepted fixes| W
  G[do-debug] --> W
```

| Stage   | Skills                                                        | You decide                                                  |
| ------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| Shape   | do-brainstorm → do-plan → do-doc-review                       | Approve or annotate the plan (in Muse or Empryo plan mode, if present); `/do-it` skips this |
| Build   | do-work → do-simplify → do-adversarial-review                 | Which review findings to fix                                |
| Ship    | do-commit (commit, cp, cpp, land) → do-git-pr-babysit; [publication routing](./docs/global/workflow/commit.md#what-it-does) | Answer ask-user gates; say go before land                   |
| Respond | do-git-pr-review-triage → Build → Ship; replies via do-git-pr-comment | Which comments to act on; approve replies before they post  |

[Muse](https://github.com/edheltzel/Muse) and Empryo are optional tools for reviewing and approving a plan; the loop works without them. The `do-commit` modes: `commit` commits locally, `cp` commits and pushes, `cpp` commits, pushes, and opens a PR, and `land` also merges it, only when you say go.

**Ways in.** New idea: `/do-brainstorm`. Known feature: `/do-plan`.
Bug: `/do-debug` (joins at Build). PR comments: `/do-git-pr-review-triage`.
Someone else's PR: `/do-git-pr-review`. Stale PR: `/do-git-pr-modernize`.
Unfinished PR or handoff: `/do-git-pr-takeover`. Second opinions: `/do-council`.

**Run it all.** `/do-it` (LFG) runs Shape → Build → Ship without the menus and
watches the PR with `do-git-pr-babysit` until it is ready to merge. It still
stops for decisions only you can make. Merging stays with you.

**Step out.** `/do-handoff` from any stage writes a note to
`docs/plans/handoffs/` and adds its open tasks to `todo.txt`, where `do-regroup`
and `do-gh-pm` pick them up. A regroup writes its own check-in to
`docs/plans/regroups/` by default (a project `AGENTS.md` can name another
plans directory) and keeps the newest five per scope. One that something
still points at, in the repo or in a task list, stays, and so does one
written backdated in the same run.

Contributing: see [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## License

WTFPL, except `skills/project/marketing/`, which is Apache-2.0 (see its [LICENSE](./skills/project/marketing/LICENSE)), and the design.how skills under `skills/project/frontend/` (`do-build-design-system`, `do-component-docs`, `do-design-system-boss`, `do-migrate-design-system`, `do-token-mapping`, `do-ui-review`) and `skills/project/design/` (`do-make-font`, `do-make-logo`, `do-make-motion`), which are MIT (see each folder's LICENSE). `skills/project/design/do-diagram-design` is MIT from a different upstream (see its LICENSE).

---

## Suggestions

Take a peek at [Matt Pocock Skills](https://github.com/mattpocock/skills) and [Lauren Tan's PStack](https://github.com/cursor/plugins/tree/main/pstack).

## Attributions

`do-teach-me` and the writing principles in `do-skill-craft` (from `writing-great-skills`) are adapted from [Matt Pocock's Skills](https://github.com/mattpocock/skills)
`do-astro` is adapted from [Astrolicious](https://github.com/astrolicious/agent-skills)
`do-illo` is copied from [tmchow/illo-skill](https://github.com/tmchow/illo-skill)
`do-gtm` (renamed from `do-marketing`) is adapted from [proxysoul/SoulStack](https://github.com/proxysoul/SoulStack) marketing (MIT)
`do-perf` is adapted from [proxysoul/SoulStack](https://github.com/proxysoul/SoulStack) `skills/enliven` (MIT)
`marketing` skills (renamed with the `uber-` prefix: `uber-ai-visibility`, `uber-competitor-analysis`, `uber-content-brief`, `uber-content-demand-finder`, `uber-keyword-research`, `uber-project-setup`, `uber-seo-action-plan`, `uber-seo-foundations`, `uber-site-audit`) are copied from [ubersuggest/seo-skills](https://github.com/ubersuggest/seo-skills) (Apache-2.0)
`do-landing-page` and `do-redesign` are original to this repo. The ideas come from [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills) and [elayadesign/redesign-skill](https://github.com/elayadesign/redesign-skill); nothing is copied, and no MIT grant is made (see [NOTICE.md](./shared/frontend/NOTICE.md))
`do-build-design-system`, `do-component-docs`, `do-design-system-boss`, `do-migrate-design-system`, `do-token-mapping`, `do-ui-review` (renamed with the `do-` prefix), `do-make-font`, `do-make-logo` and `do-make-motion` (also renamed with the `do-` prefix) are copied from [arla6ka/design.how](https://github.com/arla6ka/design.how) `skills/` @ `1ce5304466db2ba47a7a7524603e86df77c702bd` (MIT)
`do-diagram-design` (renamed with the `do-` prefix) is copied from [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) `skills/diagram-design` @ `795eec47fd376e5dda0b9e056a49520060cd2f13` (MIT)
