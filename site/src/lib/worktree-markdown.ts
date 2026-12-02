import { entryRouteKey } from "@cloudflare/nimbus-docs/runtime";
import type { LoaderContext } from "astro/loaders";
import { glob } from "astro/loaders";
import { fileURLToPath } from "node:url";

export async function loadWorktreeRoutes(context: LoaderContext) {
  const routes = new Map<string, string>();
  await glob({ base: "../docs", pattern: "{global,project}/**/*.md", retainBody: false, deferRender: true }).load({
    ...context,
    watcher: undefined,
    parseData: async (props) => props.data,
    meta: { get: () => undefined, set() { }, delete() { }, has: () => false },
    store: {
      get: () => undefined,
      entries: () => [],
      values: () => [],
      keys: () => [],
      has: () => false,
      clear() { },
      delete() { },
      addModuleImport() { },
      set(entry) {
        if (entry.filePath) {
          const path = fileURLToPath(new URL(entry.filePath, context.config.root)).replaceAll("\\", "/");
          const route = entryRouteKey(String(entry.id));
          routes.set(path, route ? `/${route}/` : "/");
        }
        return true;
      },
    },
  });
  return routes;
}
