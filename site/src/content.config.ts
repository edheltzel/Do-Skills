import { createSatteriMarkdownProcessor } from "@astrojs/markdown-satteri";
import { docsCollection, withNimbusMarkdown } from "@cloudflare/nimbus-docs/content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { normalizeWorktreeHtml, normalizeWorktreeMarkdown } from "./lib/normalize-doc-links.js";
import { loadWorktreeRoutes } from "./lib/worktree-markdown";

const options = {
  pattern: "{global,project}/**/*.md",
  schemaFields: {
    audience: z.literal("human").optional(),
  },
  strictFrontmatter: false,
};
const worktree = process.env.DOCS_WORKTREE === "1";
const docs = worktree
  ? docsCollection({ ...options, base: "../../../docs" })
  : docsCollection({ ...options, source: "do-skills" });

configureWorktreeDocs(worktree, docs);

export const collections = {
  docs: defineCollection(docs),
};


function configureWorktreeDocs(worktree: boolean, docs: ReturnType<typeof docsCollection>) {
  if (!worktree) return;
  const loader = glob({ base: "../docs", pattern: options.pattern });
  docs.loader = withNimbusMarkdown({
    name: "worktree-docs",
    async load(context) {
      const processor = await createSatteriMarkdownProcessor({ syntaxHighlight: false });
      const routes = await loadWorktreeRoutes(context);
      await loader.load({
        ...context,
        store: {
          ...context.store,
          set(entry) {
            const body = entry.body && entry.filePath
              ? normalizeWorktreeMarkdown(entry.body, fileURLToPath(new URL(entry.filePath, context.config.root)), routes)
              : entry.body;
            const rendered = entry.rendered && entry.filePath ? {
              ...entry.rendered,
              html: normalizeWorktreeHtml(entry.rendered.html, fileURLToPath(new URL(entry.filePath, context.config.root)), routes),
            } : entry.rendered;
            return context.store.set({ ...entry, body, rendered });
          },
        },
        parseData: async (props) => {
          if (props.data.title !== undefined || !props.filePath) return context.parseData(props);
          const { metadata } = await processor.render(await readFile(props.filePath, "utf8"));
          return context.parseData({
            ...props,
            data: {
              ...props.data,
              title: metadata.headings.find((heading) => heading.depth === 1)?.text ?? props.id,
            },
          });
        },
      });
    },
  });
}
