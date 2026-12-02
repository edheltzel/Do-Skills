import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(`../dist/${path}`, import.meta.url), "utf8");
for (const extension of ["md", "mdx"]) {
  const page = await read(`project/frontend/astro/index.${extension}`);
  assert.match(page, /\]\((?:https:\/\/doskills\.edheltzel\.codes)?\/project\/frontend\/modern-web-guidance\//);
  assert.doesNotMatch(page, /\]\(\.\/modern-web-guidance\.md/);
  const redirects = await read("_redirects");
  assert.ok(redirects.split("\n").includes(`/project/frontend/modern-css/index.${extension} /project/frontend/modern-web-guidance/index.${extension} 301`));
}
const html = await read("project/frontend/modern-web-guidance/index.html");
assert.match(html, /href="https:\/\/developer\.chrome\.com\/docs\/modern-web-guidance"/);
console.log("Platform migration: Markdown/MDX links, download redirects and Google Source URL verified.");
