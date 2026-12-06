import type { APIRoute } from "astro";
import {
  aboutHref,
  counts,
  docsHref,
  globalGroups,
  installCommand,
  installHref,
  projectCommand,
  projectGroups,
  repo,
  siteDescription,
  siteName,
  starts,
  steps,
} from "../site.js";

export const prerender = true;

export const GET: APIRoute = ({ site, url }) => {
  const origin = site ?? new URL(url.origin);
  const markdownOf = (href: string) => (href.endsWith("/") && href !== docsHref ? new URL(`${href}index.md`, origin).href : new URL(href, origin).href);
  const plain = (html: string) => html.replace(/<code>(.*?)<\/code>/g, "`$1`");

  const body = [
    `# ${siteName}: agent skills for Claude Code, Codex and Cursor`,
    "",
    `> ${siteDescription}`,
    "",
    "An agent skill is a SKILL.md file your coding agent reads and follows. You need an agent harness such as Claude Code, Codex, Cursor or Pi, plus Node.js 22 or newer.",
    "",
    `${siteName} ships ${counts.skills} agent skills in ${counts.groups} groups: ${counts.global} global skills installed once per machine, and ${counts.project} project skills installed per stack.`,
    "",
    "## Install",
    "",
    "Once per machine, the global skills:",
    "",
    "```bash",
    installCommand,
    "```",
    "",
    "Inside each project, the skills for its stack. Replace `<group>` with a group name such as `frontend`:",
    "",
    "```bash",
    projectCommand,
    "```",
    "",
    `Read a skill before you install it. The [install guide](${markdownOf(installHref)}) covers prerequisites, one-skill installs and checking it worked.`,
    "",
    "## Idea to pull request",
    "",
    "LFG takes a change from an idea to an open pull request in six steps. Run each step yourself, or let `/do-it` take a request through plan, work, and commit, then watch the pull request through CI and review. It skips brainstorm, and it never merges.",
    "",
    ...steps.map((step, i) => `${i + 1}. \`${step.name}\` (${step.phase}): ${plain(step.text)}`),
    "",
    "## Groups",
    "",
    `- Global (${counts.global} skills, install once with \`-g\`): ${globalGroups.join(", ")}`,
    `- Project (${counts.project} skills, install per stack): ${projectGroups.join(", ")}`,
    "",
    "## Start here",
    "",
    ...starts.map((start) => `- [${start.title}](${markdownOf(start.href)}): ${start.text}`),
    "",
    "## More",
    "",
    `- [About ${siteName}](${markdownOf(aboutHref)}): who curates it, and which skills are vendored from elsewhere.`,
    `- [Documentation index](${new URL("/llms.txt", origin).href}): every skill with a one-line description.`,
    `- [Source on GitHub](${repo})`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
