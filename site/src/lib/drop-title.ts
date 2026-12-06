import type { NimbusIntegrationOptions } from "@cloudflare/nimbus-docs";

type HastPlugin = NonNullable<NonNullable<NimbusIntegrationOptions["markdown"]>["hastPlugins"]>[number];

export function dropTitle(): HastPlugin {
  return () => {
    let dropped = false;
    return {
      name: "do-skills:drop-title",
      element: {
        filter: ["h1"],
        visit(node, ctx) {
          if (dropped) return;
          dropped = true;
          ctx.removeNode(node);
        },
      },
    };
  };
}
