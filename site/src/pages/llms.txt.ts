import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getLlmsPayload } from "@cloudflare/nimbus-docs/agent-endpoints";
import { firstSentence, listSkills } from "../lib/skills";
import { repo } from "../site.js";

export const prerender = true;

const title = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const GET: APIRoute = async (context) => {
  const payload = await getLlmsPayload({ scope: "site", surface: "index" }, { request: context.request });
  if (!payload) return new Response("Not found", { status: 404 });

  const site = context.site ?? new URL(context.url.origin);
  const docs = new Map((await getCollection("docs")).map((entry) => [entry.id, entry]));
  const lines: string[] = [];
  let heading = "";
  for (const skill of listSkills()) {
    const section = `## ${title(skill.scope)} skills: ${skill.group}`;
    if (section !== heading) {
      lines.push("", section, "");
      heading = section;
    }
    const page = skill.docsId ? docs.get(skill.docsId) : undefined;
    const url = page
      ? new URL(`/${skill.docsId}/index.md`, site).href
      : `${repo}/tree/master/skills/${skill.scope}/${skill.group}/${skill.dir}`;
    const description = page?.data.description ?? firstSentence(skill.description);
    lines.push(`- [${skill.name}](${url}): ${description}`);
  }

  const body = `${payload.body.trimEnd()}\n${lines.join("\n")}\n`;
  return new Response(body, { headers: { "Content-Type": payload.mediaType } });
};
