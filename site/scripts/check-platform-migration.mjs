import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../dist/${path}`, import.meta.url), "utf8");
const site = new URL(process.env.SITE_URL || "https://doskills.edheltzel.codes");
const redirects = (await read("_redirects")).split(/\r?\n/);
for (const extension of ["md", "mdx"]) {
  const page = await read(`project/frontend/astro/index.${extension}`);
  const links = [...page.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => new URL(match[1], site));
  assert.ok(links.some((link) => link.origin === site.origin && link.pathname === "/project/frontend/modern-web-guidance/"));
  assert.ok(redirects.includes(`/project/frontend/modern-css/index.${extension} /project/frontend/modern-web-guidance/index.${extension} 301`));
}
assert.ok(redirects.includes("/project/frontend/modern-css/ /project/frontend/modern-web-guidance/ 301"));
const html = await read("project/frontend/modern-web-guidance/index.html");
assert.match(html, /href="https:\/\/developer\.chrome\.com\/docs\/modern-web-guidance"/);
console.log("Platform migration: Markdown/MDX links, download redirects and Google Source URL verified.");
