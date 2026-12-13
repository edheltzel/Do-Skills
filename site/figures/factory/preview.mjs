import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pageHtml } from "../../../skills/global/content/anatomy/kit/iso-kit.mjs";
import { stations } from "./model.mjs";

const read = file => readFileSync(join(import.meta.dirname, file), "utf8");
const theme = process.argv.includes("--light") ? "light" : "dark";
const out = process.argv.indexOf("--out");
const path = out < 0 ? join(import.meta.dirname, `preview-${theme}.html`) : process.argv[out + 1];
const script = [
  read("model.mjs"), read("sound.mjs"), read("../../src/generated/factory-live.mjs"),
  read("live.mjs").replace(/^import .*;$/gm, ""), "mountFactory();",
].join("\n");
const html = pageHtml({
  title: "Robot assembly line", theme, width: 820, script,
  body: `<style>${read("../../src/styles/tokens.css")}${read("../../src/styles/factory.css")}</style>
    <div class="factory iso-plate" data-factory>
      ${read("../../src/generated/factory.svg")}
      <div class="factory-caption">
        <div data-steps>${stations.map(s => `<span data-step>${s.action}</span>`).join("")}</div>
        <div data-readout hidden></div>
        <div class="factory-controls" data-controls hidden>
          <button data-by="-1" aria-label="Previous station">◀</button>
          <button data-toggle>▶Ⅱ</button>
          <button data-by="1" aria-label="Next station">▶</button>
          <button data-sound aria-label="Sound effects" hidden>Sound</button>
        </div>
      </div>
    </div>`,
});
writeFileSync(path, html.replace('<html lang="en">', `<html lang="en" data-pref="${theme}" data-theme="${theme}">`));
console.log(path);
