import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { normalizeWorktreeHtml, normalizeWorktreeMarkdown } from "../src/lib/normalize-doc-links.ts";

const read = (path) => readFile(new URL(`../dist/${path}`, import.meta.url), "utf8");
checkMigration(read);


async function checkMigration(read) {
    checkPathVariants();
  const site = new URL(process.env.SITE_URL || "https://doskills.edheltzel.codes");
  const redirects = (await read("_redirects")).split(/\r?\n/);
  for (const extension of ["md", "mdx"]) {
    const page = await read(`project/frontend/astro/index.${extension}`);
    const links = [...page.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => new URL(match[1], site));
    assert.ok(links.some((link) => link.origin === site.origin && link.pathname === "/project/frontend/modern-web-guidance/"));
    assert.doesNotMatch(page, /\]\(\.\/modern-web-guidance\.md/);
    assert.ok(redirects.includes(`/project/frontend/modern-css/index.${extension} /project/frontend/modern-web-guidance/index.${extension} 301`));
  }
  const html = await read("project/frontend/modern-web-guidance/index.html");
  assert.match(html, /href="https:\/\/developer\.chrome\.com\/docs\/modern-web-guidance"/);
  console.log("Platform migration: Markdown/MDX links, download redirects and Google Source URL verified.");
}
function checkPathVariants() {
  for (const source of ["/repo/docs/project/frontend/from.md", "C:\\repo\\docs\\project\\frontend\\from.md"]) {
    const base = source.replaceAll("\\", "/").replace(/from\.md$/, "");
    const routes = new Map([[`${base}index.md`, "/project/frontend/"], [`${base}renamed.md`, "/custom-slug/"]]);
    const markdown = normalizeWorktreeMarkdown("[Index](./index.md?q=1#target)\n[Custom](./renamed.md#target)\n\n```md\n[Code](./index.md)\n```", source, routes);
    assert.match(markdown, /\/project\/frontend\/\?q=1#target/);
    assert.match(markdown, /\/custom-slug\/#target/);
    assert.match(markdown, /\[Code\]\(\.\/index\.md\)/);
    const html = normalizeWorktreeHtml('<a href="./renamed.md#target">Custom</a>', source, routes);
    assert.ok(html.includes('href="/custom-slug/#target"'));
  }
}
