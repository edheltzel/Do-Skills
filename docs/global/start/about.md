---
title: "About Do Skills: who curates it, and sources"
description: "Do Skills is a set of agent skills curated by Ed Heltzel. Which skills are original, which are vendored or adapted, and the upstream and license of each."
sidebar:
  label: "About"
---

# About

## Who makes it

Do Skills is curated by [Ed Heltzel](https://github.com/edheltzel). He uses these skills for day-to-day work and personal projects. The source lives at [edheltzel/Do-Skills](https://github.com/edheltzel/Do-Skills) on GitHub.

## What Do Skills is

Do Skills is a collection of agent skills: `SKILL.md` instruction files your coding agent reads and follows. Some are written here. Many are copied, borrowed, improved, or changed from other people's work to fit these use cases. Each one is credited below.

The skills are split into two scopes. **Global** skills help in any repo, so you install them once per machine. **Project** skills fit one stack, such as frontend or TypeScript, so you install them inside the project that needs them. The global **loop** group takes a change from an idea to an open pull request; see [LFG](../loop/it.md).

Installs and updates go through the [skills CLI](https://skills.sh) (`npx skills`). See [Install](./install.md) to get started, and [What are agent skills?](./agent-skills.md) if the idea is new.

It is a work in progress and changes often. Read a skill's `SKILL.md` before you install it.

## License

The repository is under the [WTFPL](https://github.com/edheltzel/Do-Skills/blob/master/LICENSE). Skills that come from elsewhere keep their own license file in their folder. Check that folder before you reuse a skill.

## Vendored skills

These are copied from an upstream project, sometimes renamed with the `do-` prefix or lightly changed. Each keeps its upstream license.

| Skill | Upstream | License |
| --- | --- | --- |
| `modern-web-guidance` | [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) at `9eb7c28`. Local changes are listed in its [SOURCE.md](https://github.com/edheltzel/Do-Skills/blob/master/skills/project/frontend/modern-web-guidance/SOURCE.md). | Apache-2.0 |
| `anatomy` | Keeps its upstream name so its documented command still works. Copyright Ryan, per its [LICENSE](https://github.com/edheltzel/Do-Skills/blob/master/skills/global/personal/anatomy/LICENSE). | MIT |
| `uber-ai-visibility`, `uber-competitor-analysis`, `uber-content-brief`, `uber-content-demand-finder`, `uber-keyword-research`, `uber-project-setup`, `uber-seo-action-plan`, `uber-seo-foundations`, `uber-site-audit` | [ubersuggest/seo-skills](https://github.com/ubersuggest/seo-skills), NP Digital | Apache-2.0 |
| `do-build-design-system`, `do-component-docs`, `do-design-system-boss`, `do-migrate-design-system`, `do-token-mapping`, `do-ui-review`, `do-make-font`, `do-make-logo`, `do-make-motion` | [arla6ka/design.how](https://github.com/arla6ka/design.how) at `1ce5304`, Arlan Marat | MIT |
| `do-diagram-design` | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) at `795eec4`, Cathryn Lavery | MIT |
| `do-illo` | [tmchow/illo-skill](https://github.com/tmchow/illo-skill), Trevin Chow | MIT |
| `do-show-me` | [humanlayer/skills](https://github.com/humanlayer/skills/tree/main/plugins/show-me), HumanLayer | MIT |
| `do-no-comments` | [backnotprop/pstack](https://github.com/backnotprop/pstack/tree/main/skills/no-comments), a mirror of Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack) | MIT |

## Adapted skills

These are rewritten here from upstream material. The upstream license file sits in the skill's folder.

| Skill | Adapted from | License |
| --- | --- | --- |
| `do-humanize`, `do-docs`, `do-review-frontend`, `do-review-ios` | [Beagle](https://github.com/existential-birds/beagle), Existential Birds | Apache-2.0 |
| `do-backend` | Go, Python and Rust reviews from [Beagle](https://github.com/existential-birds/beagle). Effect guidance from [PaulRBerg/agent-skills](https://github.com/PaulRBerg/agent-skills) and [kitlangton/skills](https://github.com/kitlangton/skills). | Apache-2.0 and MIT |
| `do-skill-craft` | Writing principles from [Matt Pocock's skills](https://github.com/mattpocock/skills). Review checks from [Beagle](https://github.com/existential-birds/beagle). | MIT and Apache-2.0 |
| `do-teach-me` | [Matt Pocock's skills](https://github.com/mattpocock/skills) | MIT |
| `do-astro` | [astrolicious/agent-skills](https://github.com/astrolicious/agent-skills), the Astro team | MIT |
| `do-git-pr-babysit`, `do-git-pr-comment` and the other PR and council skills | [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `1085050`, Theo Browne | MIT |
| `do-gtm`, `do-perf` | [proxysoul/SoulStack](https://github.com/proxysoul/SoulStack) | MIT |

`do-landing-page` and `do-redesign` are original to this repository. Their ideas come from [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills) and [elayadesign/redesign-skill](https://github.com/elayadesign/redesign-skill), but nothing is copied, so they ship under the repository license.

These tables follow the repository README's attributions, each skill's license file, and its `SOURCE.md` where it has one.

## Where it fits

Start with [Install](./install.md), then browse the [catalog](https://doskills.edheltzel.codes/docs/) to pick the groups your projects need. Terms such as harness and LFG are in the [glossary](./glossary.md).
