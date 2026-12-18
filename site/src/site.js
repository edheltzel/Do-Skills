import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const siteName = 'Do Skills';

export const siteDescription =
  'Agent skills for Claude Code, Codex and Cursor: a curated loop from idea to pull request, plus stack skills you add per project. Install with npx skills.';

export const starterCommand = 'npx skills add edheltzel/Do-Skills --skill=do-ducky';
export const starterInvocation = 'Use /do-ducky in Claude Code or Cursor, $do-ducky in Codex, or /skill:do-ducky in Pi.';
export const starterPrompt = 'My test passes locally but fails in CI. Help me think it through.';

/** Global install, in the GitHub shorthand the skills CLI accepts. */
export const installCommand = 'npx skills add edheltzel/Do-Skills/skills/global -g';

/** Per-project install. Replace <group> with a group name. */
export const projectCommand = 'npx skills add edheltzel/Do-Skills/skills/project/<group>';

/**
 * Skill counts shown in the hero ledger and the scope cards, read from
 * skills/<scope>/<group>/<skill>/SKILL.md at build time so they never drift.
 * The build runs from site/, so the repo root is its parent.
 */
function countSkills() {
  const root = resolve(process.cwd(), '..', 'skills');
  const dirs = (path) => readdirSync(path, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(path, d.name));
  const counts = { skills: 0, global: 0, project: 0, groups: 0, byGroup: {} };
  for (const scope of ['global', 'project']) {
    for (const group of dirs(join(root, scope))) {
      const n = dirs(group).filter((skill) => existsSync(join(skill, 'SKILL.md'))).length;
      counts[scope] += n;
      counts.byGroup[`${scope}:${group.split('/').pop()}`] = n;
      if (n > 0) counts.groups += 1;
    }
  }
  counts.skills = counts.global + counts.project;
  return counts;
}

export const counts = countSkills();

/** In-site docs hub. Canonical pages live in the repo `docs/` tree. */
export const docsHref = '/docs/';
export const installHref = '/global/start/install/';
export const repo = 'https://github.com/edheltzel/Do-Skills';

/** The LFG loop on the homepage. `text` may hold inline <code>. */
export const steps = [
  { phase: 'Shape', name: 'do-brainstorm', text: 'Decide what to build, not how.' },
  { phase: 'Shape', name: 'do-plan', text: 'Ordered units, each with a check. You approve before the build.' },
  { phase: 'Build', name: 'do-work', text: 'Run the plan one unit at a time.' },
  { phase: 'Build', name: 'do-simplify', text: 'Simplify the change without changing behavior.' },
  { phase: 'Build', name: 'do-adversarial-review', text: 'Hunt the diff for bugs. Reports, never edits.' },
  { phase: 'Ship', name: 'do-commit', text: 'Commit your changes, and add <code>cpp</code> to push and open a pull request.' },
];
export const globalGroups = ['core', 'loop', 'workflow', 'operations', 'content'];
export const projectGroups = ['typescript', 'frontend', 'design', 'backend', 'tooling', 'swift', 'marketing'];
export const starts = [
  { title: 'Install', text: 'Prerequisites, global vs project, and checking it worked.', href: installHref },
  { title: 'Talk through a bug', text: 'Use Ducky to narrow down a failing test.', href: '/global/core/ducky/' },
  { title: 'Which skills should I install?', text: 'Pick the groups your project needs.', href: docsHref },
  { title: 'Glossary', text: 'LFG, harness, plan approval, cpp and other terms.', href: '/global/start/glossary/' },
];
export const aboutHref = '/global/start/about/';

/**
 * schema.org HowTo for installing the skills, shared by the homepage and the
 * install page. Mirrors the steps in docs/global/start/install.md.
 */
export function installHowTo(site) {
  const page = new URL(installHref, site).href;
  const step = (position, name, text, anchor) => ({ '@type': 'HowToStep', position, name, text, url: `${page}#${anchor}` });
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Install agent skills for Claude Code, Codex and Cursor',
    description: 'Install one skill with npx skills and try it in your coding agent.',
    url: page,
    tool: [
      { '@type': 'HowToTool', name: 'An agent harness such as Claude Code, Codex, Cursor or Pi' },
      { '@type': 'HowToTool', name: 'Node.js 22 or newer' },
    ],
    step: [
      step(1, 'Check the prerequisites', 'Install and sign in to an agent harness, then run node -v and confirm Node.js 22 or newer.', 'prerequisites'),
      step(2, 'Install Ducky', `From your project, run ${starterCommand}.`, 'start-small'),
      step(3, 'Try Ducky', `${starterInvocation} Follow the command with: “${starterPrompt}”`, 'start-small'),
      step(4, 'Check it worked', 'Look for do-ducky in npx skills list and a question about the failing test in your agent.', 'check-it-worked'),
    ],
  };
}

/** JSON for an inline ld+json script, with `<` escaped so it cannot close the tag. */
export const jsonLd = (data) => JSON.stringify(data).replaceAll('<', '\\u003c');

/**
 * Social preview image. The landing page (LandingLayout.astro) resolves `path`
 * against the `site` origin. The file is public/og.png (1200x630).
 */
export const ogImage = {
  path: '/og.png',
  width: 1200,
  height: 630,
  alt: 'Do Skills. Agent skills for Claude Code, Codex and Cursor: a curated loop from idea to pull request, plus stack skills you add per project.',
};
