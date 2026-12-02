import { posix, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { toMarkdown } from "mdast-util-to-markdown";
import { markdownToMdast } from "satteri";
import { gfmToMarkdown } from "mdast-util-gfm";

type MarkdownNode = ReturnType<typeof markdownToMdast>;

export function normalizeWorktreeMarkdown(body: string, filePath: string) {
  const repoPath = relative(fileURLToPath(new URL("../../../", import.meta.url)), filePath);
  const tree = markdownToMdast(body);
  let changed = false;
  const visit = (node: MarkdownNode) => {
    if ((node.type === "link" || node.type === "definition") && node.url && !/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(node.url)) {
      const [, path = "", suffix = ""] = node.url.match(/^([^?#]*)(.*)$/) ?? [];
      const target = posix.normalize(posix.join(posix.dirname(repoPath), path));
      if (/^docs\/(global|project)\/.+\.mdx?$/.test(target)) {
        node.url = `/${target.slice(5).replace(/\.mdx?$/, "")}/${suffix}`;
        changed = true;
      }
    }
    if ("children" in node) node.children.forEach(visit);
  };
  visit(tree);
  return changed ? toMarkdown(tree, { extensions: [gfmToMarkdown()] }) : body;
}
