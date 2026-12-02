import { toHtml } from "hast-util-to-html";
import { gfmToMarkdown } from "mdast-util-gfm";
import { toMarkdown } from "mdast-util-to-markdown";
import { posix } from "node:path";
import { htmlToHast, markdownToMdast } from "satteri";

export function normalizeWorktreeMarkdown(body: string, filePath: string, routes: ReadonlyMap<string, string>) {
  const tree = markdownToMdast(body);
  let changed = false;
  const visit = (node: MarkdownNode) => {
    if (node.type === "link" || node.type === "definition") {
      const href = documentHref(node.url, filePath, routes);
      if (href) { node.url = href; changed = true; }
    }
    if ("children" in node) node.children.forEach(visit);
  };
  visit(tree);
  return changed ? toMarkdown(tree, { extensions: [gfmToMarkdown()] }) : body;
}

export type MarkdownNode = ReturnType<typeof markdownToMdast>;
function documentHref(raw: string, filePath: string, routes: ReadonlyMap<string, string>) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(raw)) return;
  const [, path = "", suffix = ""] = raw.match(/^([^?#]*)(.*)$/) ?? [];
  let decoded = path;
  try { decoded = decodeURI(path); } catch {}
  const target = posix.normalize(posix.join(posix.dirname(filePath.replaceAll("\\", "/")), decoded));
  const route = routes.get(target);
  return route ? `${route}${suffix}` : undefined;
}
export function normalizeWorktreeHtml(html: string, filePath: string, routes: ReadonlyMap<string, string>) {
  const tree = htmlToHast(html, { fragment: true });
  let changed = false;
  const visit = (node: ReturnType<typeof htmlToHast>) => {
    if (node.type === "element" && node.tagName === "a" && typeof node.properties.href === "string") {
      const href = documentHref(node.properties.href, filePath, routes);
      if (href) { node.properties.href = href; changed = true; }
    }
    if ("children" in node) node.children.forEach(visit);
  };
  visit(tree);
  return changed ? toHtml(tree) : html;
}
