/**
 * The LFG loop: one closed conveyor for one /do-it run. Run
 * `node site/figures/lfg/build.mjs` from the repo root. It writes
 * site/public/loop/lfg/index.html. Geometry is built once; the page moves
 * one token group and swings the gate leaf.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../skills/global/content/anatomy/kit/iso-kit.mjs";
import * as G from "../../../skills/global/content/anatomy/kit/lathe.mjs";
import * as A from "../../../skills/global/content/anatomy/kit/audit.mjs";
import { tubePieces, tubeSvg } from "../../../skills/global/content/anatomy/kit/tube.mjs";
import { kitScript } from "../../../skills/global/content/anatomy/scripts/inline-kit.mjs";
import { readoutOf, stageOf } from "./model.mjs";
import { BELT_Z, BELT_R, HALF_W, TOP_Y, BOTTOM_Y, LEFT_X, RIGHT_X, TOP, BOTTOM, SPUR_JOIN, GATE, LOOP, IDEA, BUG, SPUR, STOPS, pack } from "./loop.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "public", "loop", "lfg");
const AUDIT = process.argv.includes("--audit");

const W = 860;
const H = 540;
const PLATE = { x: -112, y: -58, w: 230, d: 128, r: 6 };

const P = k.fitProjection([...k.boxCorners(PLATE, -10, 46), [GATE[0], GATE[1] + 8, 30], [-70, -46, 26]], W, H, { pad: 18, azimuth: 46, elevation: 34 });

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);

const R = A.recorder(P);
const record = R.solid;
const items = [];
let solids = 0;

const put = (name, centre, svg, shapes = [], extra = {}) => {
  solids += 1;
  items.push({ name, at: centre, svg, shapes, ...extra });
};

const box = (name, x, y, z, w, d, h, tone, { lit = false, r = 0.8, ground = false } = {}) => {
  const plan = { x, y, w, d, r: Math.min(r, w / 5, d / 5) };
  const shape = record(A.box([x, y, z], [x + w, y + d, z + h], { name, ground }));
  put(name, [x + w / 2, y + d / 2, z + h / 2], S(k.slabOf(plan, z, h, P, 5, h > 2.4 ? 0.5 : 0), { tone, lit }), [shape]);
};

const cyl = (name, x, y, radius, z, h, tone, { steps = 16, lit = false } = {}) => {
  const shape = record(A.solid(G.frameAlong([x, y, z], [0, 0, 1]), [[0, radius], [h, radius]], { name }));
  put(name, [x, y, z + h / 2], S(k.cylinder(x, y, radius, z, h, P, steps), { tone, lit }), [shape]);
};

/** An open channel: one slab per straight run, butted end to end, never overlapping. */
const channel = (name, points, { tone = "mid", w = 4.4 } = {}) => {
  const runs = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const last = runs[runs.length - 1];
    const dir = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? "x" : "y";
    if (last && last.dir === dir) last.b = b;
    else runs.push({ dir, a, b });
  }
  runs.forEach((run, i) => {
    const [a, b] = [run.a, run.b];
    const z = Math.min(a[2], b[2]);
    if (run.dir === "x") box(`${name}.${i}`, Math.min(a[0], b[0]), (a[1] + b[1]) / 2 - w / 2, z - 1, Math.abs(b[0] - a[0]), w, 1, tone, { r: 0.4 });
    else box(`${name}.${i}`, (a[0] + b[0]) / 2 - w / 2, Math.min(a[1], b[1]), z - 1, w, Math.abs(b[1] - a[1]), 1, tone, { r: 0.4 });
  });
};

/* base */
put("halo", [0, 0, -8], `<path class="iso-halo" d="${k.haloOf(PLATE, -8, 5, P)}"/>`);
for (const [x, y] of k.corners(PLATE, 14)) {
  cyl(`stand.foot.${x}`, x, y, 4.4, -8, 1.4, "lo", { steps: 14 });
  cyl(`pad.${x}`, x, y, 2.6, -6.6, 2.6, "mid", { steps: 14 });
}
box("plate", PLATE.x, PLATE.y, -4, PLATE.w, PLATE.d, 4, "lo", { r: 6, ground: true });
put("groove", [0, 0, 0.1], Ln(k.planOutline(k.insetPlan(PLATE, 8), 0.2, P), { tone: "faint" }));
const screws = k.corners(PLATE, 11);
put("screws", [0, 0, 0.4], Ln(screws.map(([x, y]) => k.ring(x, y, 1.5, 0.3, P, 10)).join(""), { tone: "lo" }) + Dots(screws.map(([x, y]) => at([x, y, 0.5])), { size: 0.4 }));
const ruler = { x: -100, y: 58, w: 150, d: 3.4 };
box("ruler", ruler.x, ruler.y, 0, ruler.w, ruler.d, 0.7, "mid", { r: 0.3 });
put("ticks", [0, 60, 0.9], Ln(k.topTicks([ruler.x + 4, ruler.y + 0.4], [ruler.x + ruler.w - 4, ruler.y + 0.4], 8, 4, ruler.y + ruler.d - 0.3, 0.8, [0.9, 1.8], P), { tone: "lo" }));
const tag = { x: -104, y: -52, w: 30, d: 9 };
box("nameplate", tag.x, tag.y, 0, tag.w, tag.d, 0.6, "mid", { r: 0.6 });
put("nameplate.rules", [-90, -48, 0.8], Ln([20, 13, 16].map((w, i) => k.lineOnTop([tag.x + 2.4, tag.y + 2 + i * 2.4], [tag.x + 2.4 + w, tag.y + 2 + i * 2.4], 0.7, P)).join(""), { tone: "lo", free: true }));

/* the belt is a bed of slabs: two straights and two bend beds, on legs */
const BED_Z = BELT_Z - 1.4;
const BED_H = 2.6;
const BED_TOP = BED_Z + BED_H;
const span = (name, x0, x1, y, tone) => {
  const x = Math.min(x0, x1) - 1;
  const w = Math.abs(x1 - x0) + 2;
  box(`leg.${name}`, x + w / 2 - 1.4, y - 1.4, 0, 2.8, 2.8, BED_Z, "lo", { r: 0.4 });
  box(name, x, y - HALF_W, BED_Z, w, HALF_W * 2, BED_H, tone, { r: 1 });
};
span("bed.t0", LEFT_X - 2, TOP[0][1] - 9, TOP_Y, "hi");
span("bed.t1", TOP[0][1] + 9, TOP[1][1] - 9, TOP_Y, "hi");
span("bed.t2", TOP[1][1] + 9, TOP[2][1] - 9, TOP_Y, "mid");
span("bed.t3", TOP[2][1] + 9, TOP[3][1] - 9, TOP_Y, "hi");
span("bed.t4", TOP[3][1] + 9, TOP[4][1] - 7, TOP_Y, "mid");
span("bed.b0", RIGHT_X - 2, BOTTOM[0][1] + 9, BOTTOM_Y, "hi");
span("bed.b1", BOTTOM[0][1] - 9, BOTTOM[1][1] + 9, BOTTOM_Y, "mid");
span("bed.b2", BOTTOM[1][1] - 9, BOTTOM[2][1] + 9, BOTTOM_Y, "hi");
span("bed.b3", BOTTOM[2][1] - 9, LEFT_X + 2, BOTTOM_Y, "mid");
const station = (name, x, y, half = 8) => box(name, x - half, y - HALF_W, BED_Z, half * 2, HALF_W * 2, BED_H, "hi", { r: 1 });
for (const [id, x] of TOP) station(`bed.s.${x}`, x, TOP_Y, id === "seal" ? 6 : 8);
for (const [, x] of BOTTOM) station(`bed.s.${x}`, x, BOTTOM_Y);
const inner = BOTTOM_Y - TOP_Y - 2 * HALF_W;
box("leg.bend.right", RIGHT_X + 2, 1 - 1.4, 0, 2.8, 2.8, BED_Z, "lo", { r: 0.4 });
box("leg.bend.left", LEFT_X - 6, 1 - 1.4, 0, 2.8, 2.8, BED_Z, "lo", { r: 0.4 });
box("bend.right", RIGHT_X - 2, TOP_Y + HALF_W + 1, BED_Z, 14, inner - 2, BED_H, "hi", { r: 1 });
box("bend.left", LEFT_X - 12, TOP_Y + HALF_W + 1, BED_Z, 14, inner - 2, BED_H, "mid", { r: 1 });
put("belt.seam", [0, 0, BED_TOP + 0.1], Ln([TOP_Y, BOTTOM_Y].map((y) => k.planOutline({ x: LEFT_X + 2, y: y - 2.6, w: RIGHT_X - LEFT_X - 4, d: 5.2, r: 0.8 }, BED_TOP + 0.05, P)).join(""), { tone: "lit" }));

const lamp = (name, x, y, z) => {
  box(`${name}.pad`, x - 1.5, y - 1.5, z, 3, 3, 0.8, "lo", { r: 0.3 });
  cyl(`${name}.lamp`, x, y, 1.15, z + 0.8, 2.4, "mid", { steps: 12, lit: true });
  items[items.length - 1].lamp = name;
};

/* top straight, left to right */
const press = (id, x) => {
  const y = TOP_Y;
  box(`${id}.foot.a`, x - 6, y - HALF_W, BED_TOP, 2.4, 2.4, 4, "lo", { r: 0.3 });
  box(`${id}.foot.b`, x + 4, y - HALF_W, BED_TOP, 2.4, 2.4, 4, "lo", { r: 0.3 });
  box(`${id}.post.a`, x - 5.6, y - HALF_W + 0.2, BED_TOP + 4, 1.8, 2, 11.6, "mid", { r: 0.3 });
  box(`${id}.post.b`, x + 4.2, y - HALF_W + 0.2, BED_TOP + 4, 1.8, 2, 11.6, "lo", { r: 0.3 });
  box(`${id}.beam`, x - 6.4, y - HALF_W, BED_TOP + 15.6, 13, 2.4, 2.2, "hi", { r: 0.4 });
  box(`${id}.ram`, x - 1.6, y - HALF_W + 0.4, BED_TOP + 17.8, 3.2, 2, 6, "hi", { r: 0.3 });
  lamp(id === "plan" ? "shape" : "work", x + 4, y - HALF_W + 1.2, BED_TOP + 17.8);
};
press("plan", TOP[0][1]);
press("work", TOP[1][1]);

/* polish wheel */
{
  const x = TOP[2][1];
  const y = TOP_Y;
  box("polish.stand", x - 1.2, y - HALF_W, BED_TOP, 2.4, 2.4, 6, "mid", { r: 0.3 });
  cyl("polish.axle", x, y - HALF_W + 1.2, 0.9, BED_TOP + 6, 5, "mid", { steps: 10 });
  cyl("polish.wheel", x, y, 5.4, BED_TOP + 1.6, 3.2, "hi", { steps: 20 });
  lamp("simplify", x + 4, y - 2, BED_TOP + 4.8);
}

/* inspection gauge */
{
  const x = TOP[3][1];
  const y = TOP_Y;
  box("gauge.arm", x - 1, y - HALF_W, BED_TOP, 2, 2.2, 11, "mid", { r: 0.3 });
  cyl("gauge.dial", x, y - 1, 4.6, BELT_Z + 11, 2.2, "hi", { steps: 20 });
  put("gauge.bezel", [x, y - 1, BELT_Z + 13.3], Ln(k.ring(x, y - 1, 3.6, BELT_Z + 13.3, P, 20), { tone: "lo" }));
  put("gauge.ticks", [x, y - 1, BELT_Z + 13.4], Ln(k.radialTicks(x, y - 1, 2.8, 12, 3, BELT_Z + 13.4, [0.6, 1.2], P), { tone: "mid" }));
  put("gauge.needle", [x, y - 1, BELT_Z + 13.5], Ln(k.lineOnTop([x, y - 1], [x + 2.4, y + 0.6], BELT_Z + 13.5, P), { tone: "lit", free: true }));
  lamp("review", x + 4, y - HALF_W + 1.2, BED_TOP + 11);
}

/* commit stamp, on the right bend */
{
  const x = TOP[4][1];
  const y = TOP_Y + 6;
  box("stamp.foot", x - 1.3, y - HALF_W, BED_TOP, 2.6, 2.6, 6, "lo", { r: 0.3 });
  cyl("stamp.head", x, y - HALF_W + 1.3, 2.6, BED_TOP + 6, 9, "hi", { steps: 14 });
  put("stamp.knurl", [x, y, BELT_Z + 12], Ln(k.knurl(x, y, 2.6, BELT_Z + 4.4, BELT_Z + 15.4, 14, P, 0), { tone: "mid" }));
  lamp("seal", x + 4, y - HALF_W + 1, BED_TOP + 12);
}

/* bottom straight, right to left: PR rack, CI lamps, babysit dial */
{
  const x = BOTTOM[0][1];
  const y = BOTTOM_Y;
  box("pr.deck", x - 7, y + 6, BED_TOP, 14, 9, 1.2, "mid", { r: 0.4 });
  box("pr.crate", x - 3.2, y + 7.6, BED_TOP + 1.2, 6.4, 5.2, 4.6, "hi", { r: 0.4 });
  put("pr.band", [x, y, BELT_Z + 10], Ln(k.lineOnTop([x - 3.2, y], [x + 3.2, y], BELT_Z + BELT_R + 5.9, P), { tone: "lit" }));
  lamp("pr", x + 3, y + 9, BED_TOP + 5.8);
}
{
  const x = BOTTOM[1][1];
  const y = BOTTOM_Y;
  box("ci.post", x - 1.1, y + 6, BED_TOP, 2.2, 2.4, 13, "mid", { r: 0.3 });
  ["a", "b", "c"].forEach((id, i) => {
    box(`ci.arm.${id}`, x + 2, y + 6.2, BED_TOP + i * 3.2, 2.4, 2, 0.8, "lo", { r: 0.2 });
    cyl(`ci.${id}`, x + 3.2, y + 7.2, 1, BED_TOP + 0.8 + i * 3.2, 2.4, "hi", { steps: 12 });
  });
  items.filter((item) => item.name.startsWith("ci.")).forEach((item, i) => (item.ci = i));
  lamp("watch", x, y + 7.2, BED_TOP + 13);
}
{
  const x = BOTTOM[2][1];
  const y = BOTTOM_Y;
  box("dial.arm", x - 1, y + 7, BED_TOP, 2, 2, 8, "mid", { r: 0.3 });
  cyl("dial.face", x, y + 4, 4.2, BED_TOP + 8, 2, "hi", { steps: 18 });
  put("dial.ticks", [x, y + 1, BELT_Z + 10.1], Ln(k.radialTicks(x, y + 1, 2.6, 10, 2, BELT_Z + 10.1, [0.5, 1], P), { tone: "mid" }));
  put("dial.needle", [x, y + 1, BELT_Z + 10.2], Ln(k.lineOnTop([x, y + 1], [x - 2.2, y - 0.4], BELT_Z + 10.2, P), { tone: "lit", free: true }));
  lamp("return", x - 5, y + 3, BELT_Z + 8);
}

/* exit spur and the locked gate */
box("spur.gate", GATE[0] - 5, GATE[1] - 6, 0, 10, 10, BED_TOP, "lo", { r: 0.4 });
channel("spur", [[SPUR[0][0], BOTTOM_Y + HALF_W + 2, BELT_Z], [SPUR[0][0], GATE[1] - 6, BELT_Z]], { tone: "mid", w: 6 });
{
  const [x, y] = GATE;
  box("gate.post.a", x - 8, y - 1.4, 0, 2.4, 2.4, 24, "mid", { r: 0.3 });
  box("gate.post.b", x + 6, y - 1.4, 0, 2.4, 2.4, 24, "mid", { r: 0.3 });
  box("gate.lintel", x - 8.4, y - 1.8, 24, 17.2, 3.2, 2, "hi", { r: 0.4, lit: true });
  const leaf = { x: x - 6.6, y: y - 0.5, w: 13.2, d: 1.2 };
  const leafSvg = S(k.slabOf({ ...leaf, r: 0.3 }, 3, 20, P, 3, 0.3), { tone: "lo" });
  const hinge = at([leaf.x, y, 13]);
  put("gate.leaf", [x, y, 13], `<g data-hinge="${hinge[0].toFixed(2)} ${hinge[1].toFixed(2)}">${leafSvg}</g>`);
  cyl("gate.lamp", x, y - 1, 1.2, 26, 2.4, "mid", { steps: 12, lit: true });
  items[items.length - 1].lamp = "gate";
}

/* idea: a small brainstorm hopper before plan */
{
  const x = TOP[0][1] - 20;
  box("hopper.stand", x - 7, TOP_Y - 26, 0, 2, 2, 14, "mid", { r: 0.3 });
  box("hopper.stand2", x + 8, TOP_Y - 28, 0, 2, 2, 14, "lo", { r: 0.3 });
  box("hopper.bowl", x - 6, TOP_Y - 26, 14, 13, 10, 2, "hi", { r: 1 });
  box("idea.pad", TOP[0][1] - 16, TOP_Y - HALF_W - 4, BED_TOP, 8, 4, 1.2, "mid", { r: 0.4 });
  box("hopper.lip", x - 6, TOP_Y - 26, 16, 13, 2, 4, "mid", { r: 0.3 });
  channel("idea", IDEA, { tone: "mid" });
  lamp("hopper", x, TOP_Y - 22, 16);
}

/* bug chute, joining just before the stamp */
{
  box("bug.stand", TOP[4][1] - 14, -50, 0, 2, 2, 14, "lo", { r: 0.3 });
  box("bug.tray", TOP[4][1] - 16, -50, 14, 14, 8, 1.6, "mid", { r: 0.5 });
  box("bug.pad", TOP[4][1] - 12, TOP_Y - HALF_W - 6, BED_TOP, 8, 6, 1.2, "mid", { r: 0.4 });
  box("bug.run", TOP[4][1] - 12, TOP_Y - HALF_W - 6, 13.8, 8, 28, 2, "lo", { r: 0.4 });
  lamp("bug", TOP[4][1] - 8, -46, 15.6);
}

/* external PR: a side tray that never joins the belt */
{
  const x = 96;
  const y = -30;
  box("tray.deck", x, y, 0, 18, 12, 3.2, "mid", { r: 0.6 });
  box("tray.crate", x + 4, y + 2.4, 3.2, 8, 6.4, 5, "hi", { r: 0.4 });
  put("tray.band", [x + 8, y + 5, 8.4], Ln(k.lineOnTop([x + 4, y + 5.6], [x + 12, y + 5.6], 8.3, P), { tone: "lo" }));
  put("tray.mark", [x + 2, y + 2, 3.4], Ln(k.lineOnTop([x + 2, y + 3], [x + 2, y + 9], 3.3, P), { tone: "faint" }));
}

/* the token, built at the origin and moved by the page */
const pebble = S(k.cylinder(0, 0, 2.8, BELT_R + 0.3, 3.2, P, 14), { tone: "hi", lit: true });
const crateArt = S(k.slabOf({ x: -3.4, y: -2.8, w: 6.8, d: 5.6, r: 0.5 }, BELT_R + 0.3, 5, P, 4, 0.4), { tone: "hi", lit: true });
const token = `<g data-slot="token"><g data-part="pebble">${pebble}</g><g data-part="crate" style="display:none">${crateArt}</g></g>`;

const drawn = items
  .map((item) => {
    R.put({ name: item.name, at: item.at, svg: item.svg, shapes: item.shapes, bias: item.bias ?? 0, piece: item.route ?? "", attrs: `${item.lamp ? ` data-lamp="${item.lamp}"` : ""}${item.ci !== undefined ? ` data-ci="${item.ci}"` : ""}` });
    return item;
  });
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const body = R.items.map((item) => `<g data-part="${item.name}"${item.attrs ?? ""}>${item.svg}</g>`).join("") + token;

const label = "A closed conveyor on a base plate. An idea pebble rides the top straight through plan, work, a polish wheel and an inspection gauge, becomes a crate at the commit stamp on the right bend, and comes back along the bottom straight past a pull-request rack, a CI lamp column and a babysit dial. A review comment keeps the crate on the belt, round the left bend and back to work. The belt only leaves through a locked gate, which opens when you say go.";
const svg = k.figureSvg({ width: W, height: H, label, body });

const atOf = Object.fromEntries(Object.entries(STOPS).map(([name, index]) => [name, pack(LOOP).dist[index]]));
atOf.hopper = pack(LOOP).dist[STOPS.plan] - 16;
atOf.gate = pack(LOOP).dist[STOPS.spur];
const joinOf = ([x]) => x - LEFT_X;
atOf.ideaJoin = joinOf(IDEA[IDEA.length - 1]);
atOf.bugJoin = joinOf(BUG[BUG.length - 1]);
const course = { P, paths: { loop: pack(LOOP), idea: pack(IDEA), bug: pack(BUG), spur: pack(SPUR) }, at: atOf, gate: [GATE[0] - 6.6, GATE[1], 13] };
const live = readFileSync(join(HERE, "live.js"), "utf8").replace("__COURSE__", JSON.stringify(course));
const modelSource = readFileSync(join(HERE, "model.mjs"), "utf8").replace(/^export /gm, "");

const PAGE_FIX = `html,body{background:transparent}body .iso-page{width:100%;margin:0}.iso-figure{margin:0}.iso-plate{position:relative;aspect-ratio:16/10;padding:44px 8px 46px;box-sizing:border-box}.iso-legend{position:static;margin:12px 20px 0;background:transparent}.iso-svg{width:100%;height:auto;display:block}[data-lamp].is-on{filter:drop-shadow(0 0 4px var(--anatomy-lit))}[data-ci][data-lit] .iso-top{fill:var(--anatomy-lit)}.lfg-controls{position:absolute;left:20px;bottom:14px;display:flex;flex-wrap:wrap;gap:6px;z-index:2}.lfg-controls button{font:11px/1 var(--anatomy-mono,ui-monospace,monospace);letter-spacing:.04em;color:var(--anatomy-text);background:transparent;border:1px solid var(--anatomy-mid);border-radius:999px;padding:7px 10px;min-height:32px;cursor:pointer}.lfg-controls button[aria-pressed="true"]{border-color:var(--anatomy-text)}.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}@media (max-width:560px){.iso-plate{padding:40px 8px 92px}.lfg-controls{bottom:46px;left:12px;right:12px}}`;
const plate = k.plateHtml({
  fig: "Fig 1",
  title: "One ask, end to end",
  hint: "1 idea · 2 feature · 3 bug · G land · R review",
  readout: readoutOf("feature", 0),
  keys: [
    { mark: "lit", label: "The ask: a pebble, then the crate it becomes" },
    { mark: "raised", label: "Top straight builds; bottom straight ships and watches" },
    { mark: "edge", label: "Side tray: an external PR, reviewed and never edited" },
  ],
  caption: "One ask is a pebble on a closed belt. A vague idea drops from the brainstorm hopper before plan; a feature rides straight on. The top straight builds it: plan, work, polish, then the inspection gauge. The right bend stamps it into a crate, the commit, and the bottom straight ships it: the pull-request rack, the CI lamps and the babysit dial. A review comment keeps the crate on the belt, round the left bend and back to work, where it is a pebble again. The crate waits at a locked gate and leaves only when you say go. A bug joins on a short chute just before the stamp. An external pull request sits on the side tray and never joins the belt.",
  body: `<div class="iso-stage" tabindex="0" role="group" aria-label="The LFG loop. Keys 1, 2 and 3 send an idea, a feature or a bug. G opens the gate and lands when the crate waits there. R sends a review comment back around the belt to do-work.">${svg}<div class="lfg-controls"><button type="button" data-send="idea">Idea</button><button type="button" data-send="feature">Feature</button><button type="button" data-send="bug">Bug</button><button type="button" data-act="go">Go (land)</button><button type="button" data-act="review">Review comment</button></div><span role="status" aria-live="polite" data-status style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></span></div>`,
});
const themeBoot = `const root=document.body;const want=()=>{const q=new URLSearchParams(location.search).get("theme");if(q==="light"||q==="dark")return q;try{const t=window.parent.document.documentElement.dataset.theme;if(t==="light"||t==="dark")return t;}catch(e){}return "dark";};const apply=()=>{root.dataset.theme=want();};apply();try{new MutationObserver(apply).observe(window.parent.document.documentElement,{attributes:true,attributeFilter:["data-theme"]});}catch(e){}`;

mkdirSync(OUT, { recursive: true });
const page = k.pageHtml({ title: "LFG", theme: "dark", body: `<style>${PAGE_FIX}</style>${plate}`, script: `${themeBoot}\n${kitScript()}\n${modelSource}\n${live}`, width: 1040 });
writeFileSync(join(OUT, "index.html"), page);
console.log(`wrote index.html ${(page.length / 1024).toFixed(0)} KB, ${solids} solids, ${R.tubes.length} tubes, scale ${P.scale.toFixed(3)}`);
console.log("stage0", stageOf("feature", 0).skill);
if (AUDIT) {
  for (const name of ["bug.run", "bug.tray", "bug.pad", "bug.stand"]) {
    const s = R.solids.find((item) => item.name === name);
    console.log(name, s.o.map((n) => +n.toFixed(1)).join(","), s.half.map((n) => +n.toFixed(1)).join(","));
  }
  A.auditOrExit(R, P, {});
}
