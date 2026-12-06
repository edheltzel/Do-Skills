import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parse } from "yaml";

export interface Skill {
  scope: string;
  group: string;
  dir: string;
  name: string;
  description: string;
  docsId?: string;
}

const root = resolve(process.cwd(), "..");
const dirs = (path: string) =>
  readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

const frontmatter = (file: string): Record<string, unknown> => {
  const match = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? (parse(match[1]) ?? {}) : {};
};

/** First sentence of a SKILL.md description, on one line. */
export const firstSentence = (text: string) => {
  const flat = text.replace(/\s+/g, " ").trim();
  const end = flat.search(/[.!?](\s|$)/);
  return end === -1 ? flat : flat.slice(0, end + 1);
};

/** Every skill under skills/<scope>/<group>/<dir>/SKILL.md, with its docs page id when it has one. */
export function listSkills(): Skill[] {
  const skills: Skill[] = [];
  for (const scope of ["global", "project"]) {
    for (const group of dirs(join(root, "skills", scope))) {
      for (const dir of dirs(join(root, "skills", scope, group))) {
        const file = join(root, "skills", scope, group, dir, "SKILL.md");
        if (!existsSync(file)) continue;
        const data = frontmatter(file);
        const slug = dir.replace(/^do-/, "");
        const docsId = `${scope}/${group}/${slug}`;
        skills.push({
          scope,
          group,
          dir,
          name: typeof data.name === "string" ? data.name : dir,
          description: typeof data.description === "string" ? data.description : "",
          ...(existsSync(join(root, "docs", `${docsId}.md`)) ? { docsId } : {}),
        });
      }
    }
  }
  return skills;
}
