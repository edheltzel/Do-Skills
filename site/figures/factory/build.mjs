/**
 * The Do Skills factory floor. Run `node site/figures/factory/build.mjs` from
 * the repo root; it writes site/src/generated/factory.svg and factory-live.mjs.
 * Geometry is built once. The page moves one pebble group and swaps the theme.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../skills/global/content/anatomy/kit/iso-kit.mjs";
import { LOOP, GLOBAL_GROUPS, PROJECT_GROUPS, BELT_Y, BELT_Z, HOPPER_X, STATION_X, DOCK_X, GATE_X, TRIP } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../src/generated");

const W = 760;
const H = 520;

const FLOOR = { x: -118, y: -62, w: 262, d: 124, r: 6 };
const P = k.fitProjection([...k.boxCorners(FLOOR, -8, 92)], W, H, { pad: 8, azimuth: 48, elevation: 32 });

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const depth = (p) => k.depthOf(p, P);
const byDepth = (items) => [...items].sort((a, b) => a.z - b.z);

const parts = [];
const put = (name, centre, svg, extra = {}) => parts.push({ name, centre, z: depth(centre), svg, ...extra });

function slab(name, plan, z, h, tone, centre, lit = false) {
  put(name, centre ?? [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], S(k.slabOf(plan, z, h, P, 6, h > 2 ? 0.6 : 0), { tone, lit }));
}
function cyl(name, x, y, r, z, h, tone, steps = 18) {
  put(name, [x, y, z + h / 2], S(k.cylinder(x, y, r, z, h, P, steps), { tone }));
}
function box(name, x, y, z, w, d, h, tone, lit = false) {
  slab(name, { x, y, w, d, r: Math.min(1.2, w / 5, d / 5) }, z, h, tone, [x + w / 2, y + d / 2, z + h / 2], lit);
}

/**
 * Screen box of a world slab's top face, in viewBox pixels. The top face is the
 * diamond you see; a box around the whole solid hangs far below it and would
 * cover the heading column.
 */
function screenBox(plan, z) {
  const flat = k.roundedPlan(plan, 1).map(([x, y]) => k.iso([x, y, z], P));
  const xs = flat.map(([x]) => x);
  const ys = flat.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const n = (value) => Math.round(value * 10) / 10;
  return { x: n(x), y: n(y), w: n(Math.max(...xs) - x), h: n(Math.max(...ys) - y) };
}

const hits = [];

/* floor */
put("halo", [0, 0, -6], `<path class="iso-halo" d="${k.haloOf(FLOOR, -7, 4, P)}"/>`);
for (const [x, y] of k.corners(FLOOR, 16)) {
  cyl(`foot.${x}.${y}`, x, y, 4.2, -7, 1.2, "lo", 16);
  cyl(`pad.${x}.${y}`, x, y, 2.8, -5.8, 2.4, "mid", 16);
}
slab("floor", FLOOR, -3.4, 3.4, "lo");
put("groove", [0, 0, 0], L(k.planOutline(k.insetPlan(FLOOR, 7), 0.1, P), { tone: "faint" }));
const screws = k.corners(FLOOR, 9);
put("screws", [0, 0, 0.2], L(screws.map(([x, y]) => k.ring(x, y, 1.6, 0.2, P, 12)).join(""), { tone: "lo" }) + D(screws.map(([x, y]) => at([x, y, 0.3])), { size: 0.4 }));
const ruler = { x: -108, y: 50, w: 120, d: 4, r: 0.4 };
box("ruler", ruler.x, ruler.y, 0, ruler.w, ruler.d, 0.8, "mid");
put("ticks", [0, 62, 1], L(k.topTicks([ruler.x + 4, ruler.y + 0.4], [ruler.x + ruler.w - 4, ruler.y + 0.4], 6, 5, ruler.y + ruler.d - 0.3, 0.9, [1.1, 2.2], P), { tone: "lo" }));
const plate = { x: -108, y: -56, w: 34, d: 10, r: 1 };
box("nameplate", plate.x, plate.y, 0, plate.w, plate.d, 0.7, "mid");
put("nameplate.rules", [-120, -65, 0.8], L([22, 14].map((w, i) => k.lineOnTop([plate.x + 3, plate.y + 3 + i * 3], [plate.x + 3 + w, plate.y + 3 + i * 3], 0.8, P)).join(""), { tone: "lo", free: true }));

/* belt: rollers under the band, legs under the bed, near rail last of all */
const BELT = { x: -92, y: -11, w: 210, d: 22, r: 2 };
for (const x of [-80, -10, 60, 108]) {
  box(`leg.a.${x}`, x, -13, 0, 2.4, 2.4, 2.6, "lo");
  box(`leg.b.${x}`, x, 11, 0, 2.4, 2.4, 2.6, "lo");
}
box("belt.bed", BELT.x, BELT.y, 2.4, BELT.w, BELT.d, 1.6, "mid");
for (let i = 0; i < 16; i++) cyl(`roller.${i}`, BELT.x + 10 + i * 14.6, 0, 1.7, 4, 1.5, "lo", 14);
box("belt.band", BELT.x + 2, -8.2, 5.6, BELT.w - 4, 16.4, 1.3, "hi");
put("belt.seam", [0, 0, 7], L(k.planOutline({ x: BELT.x + 6, y: -7, w: BELT.w - 12, d: 14, r: 1 }, 7, P), { tone: "lit" }));
box("rail.far", BELT.x, -12.4, 5.4, BELT.w, 1.8, 3.4, "lo");

/* hopper */
const HX = HOPPER_X;
box("hopper.stand", HX - 14, -9, 0, 3, 3, 16, "mid");
box("hopper.stand2", HX + 16, -9, 0, 3, 3, 16, "mid");
box("hopper.stand3", HX - 14, 6, 0, 3, 3, 16, "mid");
box("hopper.stand4", HX + 16, 6, 0, 3, 3, 16, "mid");
box("hopper.ring", HX - 16, -12, 16, 36, 24, 2.4, "hi");
box("hopper.wall.far", HX - 15, -12, 18.4, 34, 2, 16, "mid");
box("hopper.wall.left", HX - 16, -10, 18.4, 2, 20, 16, "lo");
box("hopper.wall.right", HX + 14, -10, 18.4, 2, 20, 16, "mid");
box("hopper.lip", HX - 15, 8, 18.4, 34, 2, 6, "hi", true);
box("hopper.chute", HX - 4, 4, 8, 10, 8, 10.6, "mid");
put("hopper.bolts", [HX, 0, 17], D([[HX - 12, -9, 18.6], [HX + 12, -9, 18.6], [HX - 12, 6, 18.6], [HX + 12, 6, 18.6]].map((p) => at(p)), { size: 0.45 }));

/* stations */
const STATIONS = [
  { id: "shape", title: "shape" },
  { id: "plan", title: "plan" },
  { id: "work", title: "work" },
  { id: "polish", title: "simplify" },
  { id: "gauge", title: "review" },
  { id: "stamp", title: "commit" },
];
const BELT_TOP = 6.9;
STATION_X.forEach((x, i) => {
  const id = STATIONS[i].id;
  box(`${id}.foot.a`, x - 9, -15, 0, 3, 3, BELT_TOP, "lo");
  box(`${id}.foot.b`, x + 6, -15, 0, 3, 3, BELT_TOP, "lo");
  box(`${id}.bridge`, x - 10, -16, 14, 20, 5, 3, "mid");
  box(`${id}.post.a`, x - 9, -15.4, 17, 2.4, 3.6, 16, "mid");
  box(`${id}.post.b`, x + 6.6, -15.4, 17, 2.4, 3.6, 16, "lo");
  box(`${id}.beam`, x - 10, -16, 33, 20, 5, 3.2, "hi");
  put(`${id}.bolts`, [x, -13, 36.4], D([[x - 7, -14.6, 36.3], [x + 7, -14.6, 36.3]].map((p) => at(p)), { size: 0.45 }));
  if (id === "shape" || id === "plan") box(`${id}.die`, x - 4, -4, BELT_TOP, 8, 8, 7, "hi");
  if (id === "work") box(`${id}.ram`, x - 3, -3.4, 16, 6, 6.4, 17, "hi");
  if (id === "polish") {
    cyl(`${id}.axle`, x, 0, 1.1, 12, 12, "mid", 12);
    cyl(`${id}.wheel`, x, 0, 6, 20, 4.4, "hi", 24);
  }
  if (id === "gauge") {
    box(`${id}.arm`, x - 1.1, -8, 17, 2.2, 2.4, 12, "mid");
    cyl(`${id}.dial`, x, -2, 5.6, 27, 2.8, "hi", 22);
    put(`${id}.bezel`, [x, -2, 29.9], L(k.ring(x, -2, 4.4, 29.9, P, 24), { tone: "lo" }));
    put(`${id}.ticks`, [x, -2, 30], L(k.radialTicks(x, -2, 3.5, 16, 4, 30, [0.8, 1.5], P), { tone: "mid" }));
    put(`${id}.needle`, [x, -2, 30.1], L(k.lineOnTop([x, -2], [x + 3, 0.4], 30.1, P), { tone: "lit", free: true }));
  }
  if (id === "stamp") {
    cyl(`${id}.stamp`, x, 0, 2.8, 18, 15, "hi", 16);
    put(`${id}.knurl`, [x, 0, 28], L(k.knurl(x, 0, 2.8, 18.4, 32.6, 16, P, 0), { tone: "mid" }));
  }
  cyl(`${id}.lamp`, x + 7, -13.4, 1.2, 36.2, 2.6, "mid", 12);
});

/* dock and gate */
box("dock.deck", DOCK_X - 16, -14, 0, 46, 28, 5.2, "mid");
box("dock.cleat1", DOCK_X - 12, -11, 5.2, 3, 3, 2, "lo");
box("dock.cleat2", DOCK_X + 22, -11, 5.2, 3, 3, 2, "lo");
box("crate.a", DOCK_X - 8, -6, 5.2, 9, 8, 7, "hi");
box("crate.b", DOCK_X + 4, 2, 5.2, 9, 8, 7, "mid");
put("crate.bands", [DOCK_X, 0, 9], L([k.lineOnTop([DOCK_X - 8, -2], [DOCK_X + 1, -2], 12.3, P), k.lineOnTop([DOCK_X + 4, 6], [DOCK_X + 13, 6], 12.3, P)].join(""), { tone: "lit" }));
box("gate.post.a", GATE_X - 2, -16, 0, 3, 3, 26, "mid");
box("gate.post.b", GATE_X - 2, 13, 0, 3, 3, 26, "mid");
box("gate.lintel", GATE_X - 3, -16, 26, 5, 32, 2.4, "hi", true);
box("gate.leaf", GATE_X - 1.2, -13, 4, 1.4, 26, 22, "lo");
put("gate.lamp", [GATE_X, 0, 30], S(k.cylinder(GATE_X, 0, 1.3, 28.6, 2.6, P, 12), { tone: "mid", lit: true }));

/* gantry: five global racks */
box("gantry.rail", -100, -52, 46, 200, 4, 3, "mid");
for (const x of [-96, -30, 36, 90]) box(`gantry.post.${x}`, x, -53, 0, 3.4, 4, 46, "lo");
GLOBAL_GROUPS.forEach((name, i) => {
  const x = -90 + i * 38;
  box(`rack.${name}`, x, -62, 34, 30, 14, 12, "hi");
  box(`rack.${name}.shelf`, x + 1, -61, 39, 28, 12, 1.2, "mid", true);
  put(`rack.${name}.hook`, [x + 15, -55, 46.1], L(k.lineOnTop([x + 1, -55], [x + 29, -55], 46.1, P), { tone: "lo" }));
  hits.push({ name, scope: "global", part: `rack.${name}`, ...screenBox({ x, y: -62, w: 30, d: 14, r: 1.2 }, 46) });
});

/* cartridges: seven project stacks */
PROJECT_GROUPS.forEach((name, i) => {
  const y = -62 + i * 16;
  box(`cart.${name}`, -114, y, 0, 16, 12, 9, i % 2 ? "mid" : "hi");
  box(`cart.${name}.handle`, -112, y + 4, 9, 12, 4, 2.2, "lo", true);
  hits.push({ name, scope: "project", part: `cart.${name}`, ...screenBox({ x: -114, y, w: 16, d: 12, r: 1.2 }, 11.2) });
});
box("cart.rail", -116, -66, 0, 2, 122, 3, "lo");

/* cable tray */
box("tray", -92, 20, 7, 210, 5, 1.4, "lo");
put("tray.lip", [0, 22, 8.5], L(k.lineOnTop([-92, 24.6], [118, 24.6], 8.5, P), { tone: "faint" }));

/* pebble slot, drawn after the belt and before the near rail so it rides the belt */
const REST = [HOPPER_X + 14, 0, BELT_Z + 2.2];
const pebble = S(k.cylinder(REST[0], REST[1], 3.4, REST[2], 3.6, P, 16), { tone: "hi", lit: true });
const crate = S(k.slabOf({ x: REST[0] - 4.4, y: -3.6, w: 8.8, d: 7.2, r: 0.8 }, REST[2], 6.4, P, 4, 0.5), { tone: "hi", lit: true });

box("rail.near", BELT.x, 10.2, 5.4, BELT.w, 1.8, 3.4, "mid");
const drawn = byDepth(parts.filter((p) => p.svg));
const railAt = drawn.findIndex((p) => p.name === "rail.near");
const slot = `<g data-slot="pebble"><g data-part="pebble">${pebble}</g><g data-part="crate" style="display:none">${crate}</g></g>`;
const body = drawn.map((p, i) => `${i === railAt ? slot : ""}<g data-part="${p.name}">${p.svg}</g>`).join("");

const svg = k.figureSvg({
  width: W,
  height: H,
  label: "A small factory floor. Ideas drop into a hopper, ride a conveyor through six stations, and leave as crates through a gate that opens only when you say go. Five tool racks hang over the line and seven cartridges sit beside it.",
  body,
});

const vx = k.axisVector(P, [1, 0, 0]);
const vz = k.axisVector(P, [0, 0, 1]);
const live = `const TRIP = ${TRIP};
const SHIFT = { x: [${vx[0].toFixed(4)}, ${vx[1].toFixed(4)}], z: [${vz[0].toFixed(4)}, ${vz[1].toFixed(4)}] };
const OX = ${REST[0]}, OZ = ${REST[2]};
const LOOP = ${JSON.stringify(LOOP.map((s) => s.name))};
const LAMPS = ${JSON.stringify(STATIONS.map((s) => s.id + ".lamp"))};
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const stage = document.querySelector("[data-factory]");
const svg = stage?.querySelector("svg");
const pebble = svg?.querySelector('[data-part="pebble"]');
const crate = svg?.querySelector('[data-part="crate"]');
const say = stage?.querySelector("[data-readout]");
let running = false;
let last = 0;
let frame = 0;
let phase = "raw idea";
const t0 = performance.now();
function place(t) {
  const u = ((t % TRIP) + TRIP) % TRIP;
  let x = ${HOPPER_X + 6};
  let z = ${BELT_Z + 30};
  let kind = "ore";
  phase = "dropping in";
  if (u < 1.1) { z = ${BELT_Z + 30} - u * 26; }
  else if (u < 10.5) {
    const ride = (u - 1.1) / 9.4;
    x = ${HOPPER_X + 14} + ride * ${(DOCK_X - 8) - (HOPPER_X + 14)};
    z = ${BELT_Z + 2.2};
    const passed = ${JSON.stringify(STATION_X)}.filter((sx) => sx < x).length;
    phase = passed ? LOOP[Math.min(passed, LOOP.length) - 1] : "raw idea";
  } else if (u < 12.7) {
    x = ${DOCK_X + 4}; z = ${BELT_Z + 2.2} + ((u - 10.5) / 2.2) * 4; kind = "crate"; phase = "sealing the pull request";
  } else if (u < 14.8) {
    x = ${DOCK_X + 10} + ((u - 12.7) / 2.1) * 18; z = ${BELT_Z + 6}; kind = "crate"; phase = "waiting at the gate";
  } else {
    const leave = (u - 14.8) / 1.2;
    x = ${GATE_X + 6} + leave * 22; z = ${BELT_Z + 6}; kind = "crate"; phase = leave > 0.85 ? "landed" : "through the gate";
  }
  const node = kind === "crate" ? crate : pebble;
  if (pebble) pebble.style.display = kind === "ore" ? "" : "none";
  if (crate) crate.style.display = kind === "crate" ? "" : "none";
  if (node) node.setAttribute("transform", "translate(" + ((x - OX) * SHIFT.x[0] + (z - OZ) * SHIFT.z[0]).toFixed(2) + " " + ((x - OX) * SHIFT.x[1] + (z - OZ) * SHIFT.z[1]).toFixed(2) + ")");
  if (say && !stage.dataset.group) say.textContent = phase;
  const lamp = kind === "ore" && u >= 1.1 ? LAMPS[${JSON.stringify(STATION_X)}.filter((sx) => sx < x + 6).length - 1] : null;
  const gate = phase === "waiting at the gate" || phase === "through the gate" ? "gate.lamp" : null;
  svg?.querySelectorAll(".is-on").forEach((el) => { if (el.dataset.part !== lamp && el.dataset.part !== gate) el.classList.remove("is-on"); });
  for (const name of [lamp, gate]) if (name) svg?.querySelector('[data-part="' + name + '"]')?.classList.add("is-on");
}
function tick(now) {
  if (!running) return;
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 0;
  last = now;
  place((now - t0) / 1000);
  frame = requestAnimationFrame(tick);
}
function start() { if (reduce || running) return; running = true; last = 0; frame = requestAnimationFrame(tick); }
function stop() { running = false; cancelAnimationFrame(frame); }
if (svg && "IntersectionObserver" in window) {
  new IntersectionObserver((entries) => {
    const on = entries[entries.length - 1].isIntersecting;
    if (on) start(); else stop();
  }, { rootMargin: "120px 0px" }).observe(svg);
}
const sync = () => { if (stage) stage.dataset.theme = root.dataset.theme === "light" ? "light" : "dark"; };
new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
sync();
if (reduce) place(4);
const held = new Set();
  const show = (el) => {
  held.add(el);
    svg?.querySelector(".is-hot")?.classList.remove("is-hot");
    svg?.querySelector('[data-part="' + el.dataset.part + '"]')?.classList.add("is-hot");
    stage.dataset.group = el.dataset.group;
    if (say) say.textContent = el.dataset.read;
  };
  const hide = (el) => {
  held.delete(el);
    if (held.size) return;
  svg?.querySelector(".is-hot")?.classList.remove("is-hot");
  delete stage.dataset.group;
    if (say) say.textContent = phase;
};
stage?.querySelectorAll("[data-group]").forEach((el) => {
  el.addEventListener("pointerenter", () => show(el));
  el.addEventListener("pointerleave", () => hide(el));
  el.addEventListener("focus", () => show(el));
  el.addEventListener("blur", () => hide(el));
});
const copy = document.querySelector("#stage .copy");
const trim = () => {
  if (!stage || !copy) return;
  const edge = copy.getBoundingClientRect().right;
  stage.querySelectorAll(".factory-hit").forEach((hit) => {
    const box = hit.getBoundingClientRect();
    const cut = box.left < edge ? Math.min(box.width, edge - box.left) : 0;
    hit.style.setProperty("--cut", cut + "px");
    hit.style.pointerEvents = cut > 1 ? "none" : "";
  });
};
trim();
addEventListener("resize", trim);
`;

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "factory.svg"), svg);
writeFileSync(join(OUT, "factory-live.mjs"), `export function mountFactory() {\n${live}\n}\nexport const partCount = ${parts.length};\nexport const hits = ${JSON.stringify(hits)};\n`);
console.log(`factory: ${parts.length} parts, ${hits.length} hits → ${join(OUT, "factory.svg")}`);
