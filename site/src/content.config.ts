import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { docsCollection, withNimbusMarkdown } from "@cloudflare/nimbus-docs/content";
import { readFile } from "node:fs/promises";
import { createSatteriMarkdownProcessor } from "@astrojs/markdown-satteri";
import { glob } from "astro/loaders";
import { fileURLToPath } from "node:url";
import { normalizeWorktreeMarkdown } from "./lib/worktree-markdown";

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
      await loader.load({
        ...context,
        store: {
          ...context.store,
          set(entry) {
            const body = entry.body && entry.filePath
              ? normalizeWorktreeMarkdown(entry.body, fileURLToPath(new URL(entry.filePath, context.config.root)))
              : entry.body;
            return context.store.set({ ...entry, body });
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
