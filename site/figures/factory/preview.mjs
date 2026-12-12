import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pageHtml } from "../../../skills/global/content/anatomy/kit/iso-kit.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const svg = readFileSync(join(here, "../../src/generated/factory.svg"), "utf8");
const source = readFileSync(join(here, "../../src/generated/factory-live.mjs"), "utf8");
const live = source.replace("export function mountFactory() {", "").replace(/\n}\nexport const partCount[\s\S]*$/, "");
const theme = process.argv.includes("--light") ? "light" : "dark";
const html = pageHtml({
  title: "factory",
  theme,
  width: 820,
  body: `<div data-factory data-theme="${theme}"><div class="iso-plate">${svg}<span data-readout></span></div></div>`,
  script: live,
});
writeFileSync(join(here, `preview-${theme}.html`), html);
console.log(theme);