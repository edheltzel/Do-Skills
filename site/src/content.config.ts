import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { docsCollection } from "@cloudflare/nimbus-docs/content";
import { readFile } from "node:fs/promises";
import { createSatteriMarkdownProcessor } from "@astrojs/markdown-satteri";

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
  const load = docs.loader.load.bind(docs.loader);
  docs.loader = {
    ...docs.loader,
    async load(context) {
      const processor = await createSatteriMarkdownProcessor({ syntaxHighlight: false });
      await load({
        ...context,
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
  };
}
