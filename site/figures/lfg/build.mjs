import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../skills/global/content/anatomy/kit/iso-kit.mjs";
import * as G from "../../../skills/global/content/anatomy/kit/lathe.mjs";
import * as A from "../../../skills/global/content/anatomy/kit/audit.mjs";
import { kitScript } from "../../../skills/global/content/anatomy/scripts/inline-kit.mjs";
import { readoutOf, stageOf } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "public", "loop", "lfg");
const AUDIT = process.argv.includes("--audit");

const W = 860;
const H = 520;

const PLATE = { x: -150, y: -78, w: 300, d: 156, r: 7 };
const PLATE_H = 10;
const FOOT = 4.4;
const Y = 6;
const YB = -40;
const YR = 44;
const DECK = 5.5;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT, 0), [-142, -70, 64], [146, 66, 52]],
  W,
  H,
  { pad: 22, azimuth: 36, elevation: 33 },
);

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

const R = A.recorder(P);
const record = R.solid;
const put = (name, ref, svg, shapes = [], extra = {}) => R.put({ name, at: ref, svg, shapes, piece: "bench", ...extra });
const parts = [];
const note = (html) => parts.push(html);

function box(name, plan, z, h, style = {}, opt = {}) {
  const shape = record(A.slab(plan, z, h, { name }, opt.steps ?? 3));
  put(name, [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], S(k.slabOf(plan, z, h, P, opt.steps ?? 3, opt.bevel ?? 0.45), { tone: "mid", ...style, inner: opt.inner || "" }) + (opt.extra || ""), [shape], { bias: opt.bias || 0 });
}
function cyl(name, x, y, r, z, h, style = {}, opt = {}) {
  const shape = record(A.cylinder(x, y, r, z, h, { name }));
  put(name, [x, y, z + h / 2], S(k.cylinder(x, y, r, z, h, P, opt.steps ?? 20, opt.bevel ?? 0), { tone: "mid", ...style }) + (opt.extra || ""), [shape]);
}
function screwsOn(plan, z, inset = 1.6) {
  const pts = [[plan.x + inset, plan.y + inset], [plan.x + plan.w - inset, plan.y + inset], [plan.x + inset, plan.y + plan.d - inset], [plan.x + plan.w - inset, plan.y + plan.d - inset]];
  return Dots(pts.map(([x, y]) => at([x, y, z])), { size: 0.42 });
}

note(`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT, PLATE_H, P)}"/>`);
for (const [x, y] of byDepth(k.corners(PLATE, 16))) {
  note(S(k.cylinder(x, y, 5.6, -PLATE_H - FOOT, 1.3, P, 22), { tone: "lo" }));
  note(S(k.cylinder(x, y, 4.3, -PLATE_H - FOOT + 1.3, FOOT - 1.3, P, 22), { tone: "mid" }));
  record(A.cylinder(x, y, 4.3, -PLATE_H - FOOT, FOOT, { name: `foot.${x}`, ground: true }));
}
record(A.slab(PLATE, -PLATE_H, PLATE_H, { name: "plate", ground: true }, 6));
note(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 6, 1.3), { tone: "mid", inner: Ln(k.sideSeam(PLATE, -4, P, 6), { tone: "faint" }) }));
note(Ln(k.planOutline(k.insetPlan(PLATE, 4), 0, P), { tone: "lo" }));
{
  const screws = k.corners(PLATE, 8);
  note(Ln(screws.map(([x, y]) => k.ring(x, y, 1.8, 0, P, 12)).join(""), { tone: "lo" }));
  note(Dots(screws.map(([x, y]) => at([x, y, 0])), { size: 0.46 }));
}
const STRIP = { x: -132, y: PLATE.y + PLATE.d - 13, w: 180, d: 6, r: 1 };
note(S(k.slabOf(STRIP, 0, 0.5, P, 3), { tone: "lo", crease: "none" }));
{
  const ticks = k.topTicks(STRIP.x + 3, STRIP.x + STRIP.w - 3, 6, 5, STRIP.y, 0.5, [1.5, 2.8], P);
  note(Ln(ticks.minor, { tone: "lo" }));
  note(Ln(ticks.major, { tone: "mid" }));
}
const LABEL = { x: 62, y: PLATE.y + PLATE.d - 22, w: 32, d: 12, r: 1 };
note(S(k.slabOf(LABEL, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
note(Ln(k.planOutline(k.insetPlan(LABEL, 1.1), 0.6, P), { tone: "faint" }));
for (const [yy, len] of [[3, 24], [5.6, 18], [8.2, 14]]) note(Ln(k.lineOnTop([LABEL.x + 2.4, LABEL.y + yy], [LABEL.x + 2.4 + len, LABEL.y + yy], 0.65, P), { tone: "lo", free: true }));
note(k.faceTextSvg(k.topMatrix([LABEL.x + 15, LABEL.y + 5.4], 0.7, P, "x"), "LFG", { size: 2.4, tone: "lo", anchor: "middle" }));

function rail(name, y, x0, x1) {
  box(name, { x: x0, y: y - 2.4, w: x1 - x0, d: 4.8, r: 1.1 }, 0, 2.6, { tone: "mid" }, { bevel: 0.35, steps: 2 });
  const ticks = k.topTicks(x0 + 2, x1 - 2, 7, 4, y - 2.4, 2.6, [1, 1.9], P);
  note(Ln(ticks.minor, { tone: "lo" }));
  note(Ln(ticks.major, { tone: "mid" }));
  for (const x of [x0 + 4, x1 - 4]) note(Dots([at([x, y, 2.6])], { size: 0.4 }));
}
rail("rail.main", Y, -90, 118);
rail("rail.bug", YB, -60, 24);
rail("rail.ret", YR, -24, 80);

function channel(name, points) {
  const route = G.fillet(points, 8, 6, { P });
  route.forEach((p, i) => {
    if (i === route.length - 1) return;
    const a = p;
    const b = route[i + 1];
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 3) return;
    const along = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]);
    const plan = along
      ? { x: Math.min(a[0], b[0]), y: my - 2.4, w: len, d: 4.8, r: 1.2 }
      : { x: mx - 2.4, y: Math.min(a[1], b[1]), w: 4.8, d: len, r: 1.2 };
    box(`${name}.${i}`, plan, 1.4, 2.2, { tone: "lo" }, { bevel: 0.3, steps: 2 });
  });
}

const HOP = [-132, Y];
channel("drop", [[HOP[0] + 6, HOP[1], 30], [HOP[0] + 20, HOP[1], 16], [-100, Y, DECK + 3]]);
const GX = -86;
channel("to.main", [[GX + 14, Y, DECK + 3], [-56, Y, DECK + 3]]);
channel("to.bug", [[GX + 12, Y + 4, DECK + 3], [-60, YB + 10, DECK + 3], [-44, YB, DECK + 3]]);
channel("to.side", [[GX - 6, Y - 8, DECK + 3], [-104, -34, DECK + 3], [-118, -56, DECK + 2]]);
channel("ret", [[96, Y + 8, DECK + 3], [108, YR, DECK + 3], [-16, YR, DECK + 3], [-30, Y + 6, DECK + 3]]);
channel("bypass", [[28, YB, DECK + 3], [60, YB + 12, DECK + 3], [78, Y, DECK + 3]]);

function hopper() {
  const [x, y] = HOP;
  cyl("hop.foot", x, y, 8, 0, 3.2, { tone: "mid" }, { steps: 28 });
  note(Dots([[-5, -5], [5, -5], [0, 6]].map(([dx, dy]) => at([x + dx, y + dy, 3.2])), { size: 0.4 }));
  cyl("hop.stem", x, y, 2.4, 3.2, 18, { tone: "mid", crease: "none" }, { steps: 16, extra: Ln([9, 16].map((z) => k.sideArc(x, y, 2.4, z, P, 12)).join(""), { tone: "faint" }) });
  const bowl = G.frameAlong([x, y, 24], [0, 0, 1]);
  const profile = [[0, 11], [2.2, 11], [8, 5], [13, 3.4]];
  put("hop.bowl", [x, y, 31], S(G.lathe([[0, 0], ...profile], bowl, P, { steps: 40 }), { tone: "hi" }), [record(A.solid(bowl, profile, { name: "hop.bowl" }))]);
  note(Ln(G.circleOf(bowl, 13, 2.4, P, 24), { tone: "faint" }));
  cyl("hop.lip", x, y, 3.8, 36.6, 1.4, { tone: "mid" }, { steps: 22 });
}
hopper();

function router() {
  box("gate.bed", { x: GX - 11, y: Y - 13, w: 24, d: 26, r: 2 }, 0, 4.2, { tone: "mid" }, { bevel: 0.5, extra: screwsOn({ x: GX - 11, y: Y - 13, w: 24, d: 26 }, 4.2, 2) });
  cyl("gate.pin", GX, Y, 1.7, 4.2, 6, { tone: "hi" }, { steps: 14 });
  note(`<g data-part="gate">${S(k.slabOf({ x: GX - 1.3, y: Y - 1.6, w: 18, d: 3.2, r: 1.2 }, 9.2, 2.4, P, 3, 0.3), { tone: "hi" })}</g>`);
  record(A.slab({ x: GX - 1.3, y: Y - 1.6, w: 18, d: 3.2, r: 1.2 }, 9.2, 2.4, { name: "gate.vane" }, 3));
  for (const dy of [-9, 0, 9]) cyl(`gate.mouth.${dy}`, GX + 16, Y + dy, 2.1, 3.4, 3, { tone: "lo" }, { steps: 14 });
  const knob = G.frameAlong([GX, Y + 16, 10], [0, 1, 0]);
  put("gate.knob", [GX, Y + 19, 10], S(G.disc(0, 6, 2.8, knob, P, { steps: 22, bevel: 0.2 }), { tone: "mid" }) + Ln(G.ribsOf(knob, 0, 6, 2.8, 16, P).ribs, { tone: "lo" }), [record(A.disc(knob, 0, 6, 2.8, { name: "gate.knob" }))]);
}
router();

const XS = { shape: -28, work: 12, simplify: 48, review: 82, seal: 100, pr: 118 };

function anvil(id, x, top) {
  const plan = { x: x - 11, y: Y - 13, w: 22, d: 24, r: 2 };
  box(`${id}.bed`, plan, 0, 6, { tone: "mid" }, { bevel: 0.6, extra: screwsOn(plan, 6, 2.4) });
  cyl(`${id}.post`, x, Y - 2, 2.2, 6, top - 12, { tone: "mid", crease: "none" }, { steps: 16 });
  box(`${id}.head`, { x: x - 8, y: Y - 10, w: 16, d: 16, r: 1.8 }, top - 6, 7, { tone: "hi" }, { bevel: 0.6 });
  note(Ln(k.planOutline({ x: x - 4, y: Y - 6, w: 8, d: 8, r: 0.6 }, top + 1, P, 2), { tone: "lo" }));
}
anvil("shape", XS.shape, 30);
anvil("seal", XS.seal, 26);

function press(x) {
  const plan = { x: x - 15, y: Y - 16, w: 30, d: 30, r: 2.4 };
  box("press.bed", plan, 0, 6, { tone: "mid" }, { bevel: 0.7, extra: screwsOn(plan, 6, 2.6) });
  for (const dx of [-10, 10]) cyl(`press.col.${dx}`, x + dx, Y - 2, 1.9, 6, 28, { tone: "mid" }, { steps: 14 });
  box("press.crown", { x: x - 15, y: Y - 10, w: 30, d: 15, r: 1.6 }, 34, 4.2, { tone: "hi" }, { bevel: 0.5, extra: screwsOn({ x: x - 15, y: Y - 10, w: 30, d: 15 }, 38.2, 2.4) });
  note(`<g data-part="ram">${S(k.slabOf({ x: x - 8, y: Y - 9, w: 16, d: 14, r: 1.4 }, 18, 10, P, 3, 0.5), { tone: "hi" })}</g>`);
  record(A.slab({ x: x - 8, y: Y - 9, w: 16, d: 14, r: 1.4 }, 18, 10, { name: "press.ram" }, 3));
  for (const dx of [-8, 8]) {
    const c = k.coil(6, 18, [x + dx, Y - 2], 4, 6, "y", P);
    note(Ln(c.back, { tone: "lo" }));
    note(Ln(c.front, { tone: "mid" }));
  }
}
press(XS.work);

function wheel(x) {
  box("wheel.bed", { x: x - 13, y: Y - 14, w: 26, d: 24, r: 2 }, 0, 5.4, { tone: "mid" }, { bevel: 0.6 });
  const F = G.frameAlong([x, Y + 4, 18], [0, 1, 0]);
  put("wheel.axle", [x, Y + 3, 15], S(G.disc(-2, 2, 1.3, F, P, { steps: 16 }), { tone: "mid" }), [record(A.disc(F, -2, 2, 1.3, { name: "wheel.axle" }))]);
  note(`<g data-part="wheel">${S(G.disc(-1.4, 1.4, 10.5, F, P, { steps: 48 }), { tone: "hi" })}${Ln(G.circleOf(F, 1.4, 9, P, 36), { tone: "lo" })}${Ln(G.ribsOf(F, -1.4, 1.4, 10.5, 20, P).ribs, { tone: "lo" })}</g>`);
  record(A.disc(F, -1.4, 1.4, 10.5, { name: "wheel.disc" }));
  box("wheel.guard", { x: x - 11, y: Y - 9, w: 3.2, d: 14, r: 0.8 }, 7, 15, { tone: "lo" }, { bevel: 0.3 });
  cyl("wheel.knob", x + 8, Y + 8, 2.2, 4.6, 3.4, { tone: "mid" }, { steps: 16, extra: Ln(k.knurl(x + 8, Y + 8, 2.2, 4.6, 8, 14, P), { tone: "lo" }) });
}
wheel(XS.simplify);

function gauge(x) {
  box("gauge.foot", { x: x - 7, y: Y - 9, w: 14, d: 14, r: 1.4 }, 0, 4, { tone: "mid" }, { bevel: 0.4 });
  cyl("gauge.stem", x, Y - 2, 1.7, 4, 16, { tone: "mid" }, { steps: 14 });
  cyl("gauge.face", x, Y - 2, 11, 22, 4.2, { tone: "hi", crease: "lo" }, { steps: 44, bevel: 0.5 });
  note(Ln(k.knurl(x, Y - 2, 8.6, 20.4, 23.6, 48, P, 0.25), { tone: "lo" }));
  note(Ln(k.ring(x, Y - 2, 7.2, 23.6, P, 40), { tone: "lo" }));
  const ticks = k.radialTicks(x, Y - 2, 6, 30, 5, 23.7, [1, 2], P);
  note(Ln(ticks.minor, { tone: "lo" }));
  note(Ln(ticks.major, { tone: "mid" }));
  note(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${k.lineOnTop([x - 1.2, Y - 0.6], [x + 5.4, Y - 5.2], 23.9, P)}" style="stroke-width:1.05"/>`);
  note(Ln(k.ring(x, Y - 2, 1.3, 23.7, P, 12), { tone: "mid" }));
}
gauge(XS.review);

function mailbox(x) {
  const plan = { x: x - 10, y: Y - 12, w: 20, d: 22, r: 1.8 };
  box("mail.body", plan, 0, 22, { tone: "mid" }, { bevel: 0.6, inner: Ln(k.sideSeam(plan, 11, P, 3), { tone: "faint" }) });
  note(Ln(k.planOutline({ x: x - 5, y: Y - 2, w: 10, d: 1.4, r: 0.4 }, 12, P, 2), { tone: "lo" }));
  box("mail.flag", { x: x + 7, y: Y + 1, w: 1.6, d: 7, r: 0.4 }, 13, 8, { tone: "hi" }, { bevel: 0.2 });
}
mailbox(124);

function rack() {
  box("rack.back", { x: 132, y: Y - 22, w: 3.4, d: 40, r: 0.7 }, 0, 36, { tone: "lo" }, { bevel: 0.3 });
  for (let i = 0; i < 6; i++) box(`rack.slot.${i}`, { x: 124, y: Y - 20 + i * 6, w: 9, d: 1.3, r: 0.3 }, 6, 0.9, { tone: "mid" }, { bevel: 0, steps: 1 });
  note(Dots([8, 18, 28].map((z) => at([134, Y - 2, z])), { size: 0.42 }));
}
rack();

function watch() {
  box("ci.col", { x: 99, y: Y - 8, w: 10, d: 14, r: 1.6 }, 0, 40, { tone: "mid" }, { bevel: 0.6 });
  [10, 18, 26].forEach((z, i) => {
    note(`<g data-part="lamp" data-lamp="${i}">${S(k.cylinder(104, Y - 1, 2.4, z, 3, P, 16), { tone: "lo" })}</g>`);
    record(A.cylinder(104, Y - 1, 2.4, z, 3, { name: `lamp.${i}` }));
  });
  cyl("ci.cap", 104, Y - 1, 3.2, 34, 1.8, { tone: "hi" }, { steps: 16 });
  box("sit.foot", { x: 72, y: Y + 14, w: 18, d: 16, r: 1.5 }, 0, 4.4, { tone: "mid" }, { bevel: 0.4 });
  cyl("sit.stem", 81, Y + 22, 1.7, 4.4, 15, { tone: "mid" }, { steps: 12 });
  cyl("sit.face", 81, Y + 22, 7.2, 19, 3.4, { tone: "hi", crease: "lo" }, { steps: 32, bevel: 0.3 });
  note(Ln(k.ring(81, Y + 22, 6, 22.4, P, 28), { tone: "lo" }));
  const ticks = k.radialTicks(81, Y + 22, 5, 20, 4, 22.5, [0.9, 1.8], P);
  note(Ln(ticks.minor, { tone: "lo" }));
  note(Ln(ticks.major, { tone: "mid" }));
  note(`<path data-part="sit-needle" class="iso-line" data-tone="hi" data-free="start" d="${k.lineOnTop([81, Y + 22], [85, Y + 25.6], 22.7, P)}"/>`);
}
watch();

function mergeGate() {
  const x = 140;
  box("jamb.a", { x, y: Y - 14, w: 4.4, d: 6, r: 0.9 }, 0, 24, { tone: "mid" }, { bevel: 0.4 });
  box("jamb.b", { x, y: Y + 6, w: 4.4, d: 6, r: 0.9 }, 0, 24, { tone: "mid" }, { bevel: 0.4 });
  box("lintel", { x, y: Y - 14, w: 4.4, d: 26, r: 0.9 }, 24, 3.4, { tone: "hi" }, { bevel: 0.4 });
  note(`<g data-part="leaf">${S(k.slabOf({ x: x + 0.6, y: Y - 8, w: 2.6, d: 14, r: 0.7 }, 2, 21, P, 2, 0.3), { tone: "hi" })}</g>`);
  record(A.slab({ x: x + 0.6, y: Y - 8, w: 2.6, d: 14, r: 0.7 }, 2, 21, { name: "leaf" }, 2));
  const key = G.frameAlong([x + 8, Y - 1, 13], [1, 0, 0]);
  put("barrel", [x + 10, Y - 1, 13], S(G.disc(0, 5, 2.1, key, P, { steps: 18 }), { tone: "mid" }), [record(A.disc(key, 0, 5, 2.1, { name: "barrel" }))]);
  note(`<g data-part="key">${S(G.disc(5, 11, 0.55, key, P, { steps: 12 }), { tone: "hi", lit: true })}${Ln(k.pathOf([at([x + 19, Y - 1, 13]), at([x + 23, Y - 1, 15])]), { tone: "hi", free: "end" })}</g>`);
  record(A.disc(key, 5, 11, 0.55, { name: "keybow" }));
}
mergeGate();

function tray() {
  box("tray", { x: -142, y: -70, w: 44, d: 24, r: 2 }, 0, 2.6, { tone: "lo" }, { bevel: 0.3 });
  for (const plan of [
    { x: -142, y: -70, w: 44, d: 2, r: 0.4 },
    { x: -142, y: -48, w: 44, d: 2, r: 0.4 },
    { x: -142, y: -70, w: 2, d: 24, r: 0.4 },
  ]) box(`tray.lip.${plan.y}.${plan.w}`, plan, 2.6, 3.4, { tone: "mid" }, { bevel: 0.2, steps: 1 });
}
tray();

box("bug.bench", { x: -16, y: YB - 10, w: 26, d: 18, r: 1.5 }, 0, 4.4, { tone: "mid" }, { bevel: 0.4 });
cyl("bug.lamp", -3, YB - 1, 2.8, 4.4, 8, { tone: "hi" }, { steps: 16 });
note(Ln(k.ring(-3, YB - 1, 1.7, 12.4, P, 14), { tone: "lo" }));

note(`<g data-part="carriage">${S(k.slabOf({ x: -9, y: Y - 7, w: 18, d: 14, r: 1.8 }, DECK, 3.6, P, 3, 0.45), { tone: "hi" })}${Dots([-6, -2, 2, 6].map((dx) => at([dx, Y + 6, DECK + 3.6])), { size: 0.4, tone: "lo" })}</g>`);
record(A.slab({ x: -9, y: Y - 7, w: 18, d: 14, r: 1.8 }, DECK, 3.6, { name: "carriage" }, 3));
const tokenArt = () => {
  const c = at([0, 0, 2.6]);
  const e = at([4.6, 0, 2.6]);
  const rx = Math.hypot(e[0] - c[0], e[1] - c[1]);
  return `<g><ellipse cx="${c[0].toFixed(1)}" cy="${(c[1] + rx * 0.34).toFixed(1)}" rx="${(rx * 1.5).toFixed(1)}" ry="${(rx * 0.5).toFixed(1)}" fill="var(--anatomy-lit)" opacity="0.18"/><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * 0.62).toFixed(1)}" fill="var(--anatomy-lit)" stroke="var(--anatomy-text)" stroke-width="1.6"/></g>`;
};
const movers = `<g data-part="token">${tokenArt()}</g><g data-part="side-token" style="display:none">${tokenArt()}</g>`;

const MARKS = {
  hopper: [HOP[0], HOP[1], 44],
  router: [GX + 9, Y, 13],
  shape: [XS.shape, Y, DECK + 4],
  work: [XS.work, Y, DECK + 4],
  simplify: [XS.simplify, Y, DECK + 4],
  review: [XS.review, Y, DECK + 4],
  seal: [XS.seal, Y, DECK + 4],
  pr: [124, Y, 13],
  watch: [104, Y, DECK + 5],
  gate: [134, Y, DECK + 4],
  bug: [-3, YB, DECK + 4],
  tray: [-120, -58, 6.5],
  return: [34, YR, DECK + 4],
};

const pivots = { gate: at([GX, Y, 10.4]), wheel: at([XS.simplify, Y + 4, 18]) };

A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const drawn = R.items.map((item) => `<g data-name="${item.name}">${item.svg}</g>`).join("");
const label = "A bench-top sorting line for one ask. A lit token drops from a hopper through a three-way gate, rides past a stamp, a press, a deburring wheel and a dial, is sealed, posted to a rack, watched by lamps, and waits at a locked gate.";
const svg = k.figureSvg({ width: W, height: H, label, body: [...parts, drawn, movers] });

const live = readFileSync(join(HERE, "live.js"), "utf8").replace("__MARKS__", JSON.stringify(MARKS)).replace("__P__", JSON.stringify(P)).replace("__PIVOTS__", JSON.stringify(pivots));
const modelSource = readFileSync(join(HERE, "model.mjs"), "utf8").replace(/^export /gm, "");
const PAGE_FIX = `html,body{background:transparent}body .iso-page{width:100%;margin:0}.iso-figure{margin:0}.iso-plate{position:relative;aspect-ratio:16/9;padding:44px 8px 46px;box-sizing:border-box}.iso-legend{position:static;margin:12px 20px 0;background:transparent}.iso-svg{width:100%;height:auto;display:block}.lfg-controls{position:absolute;left:20px;bottom:14px;display:flex;flex-wrap:wrap;gap:6px;z-index:2}.lfg-controls button{font:11px/1 var(--anatomy-mono,ui-monospace,monospace);letter-spacing:.04em;color:var(--anatomy-text);background:transparent;border:1px solid var(--anatomy-mid);border-radius:999px;padding:7px 10px;min-height:32px;cursor:pointer}.lfg-controls button[aria-pressed="true"]{border-color:var(--anatomy-text)}.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}@media (max-width:560px){.iso-plate{padding:40px 8px 92px}.lfg-controls{bottom:46px;left:12px;right:12px}}`;
const body = k.plateHtml({
  fig: "Fig 1",
  title: "One ask, end to end",
  hint: "1 idea · 2 feature · 3 bug · G land",
  readout: readoutOf("feature", 0),
  keys: [
    { mark: "lit", label: "The ask: the one token on the line" },
    { mark: "raised", label: "Shape, Build, Ship: stamp, press, wheel, dial, seal, rack" },
    { mark: "edge", label: "Side tray: an external PR, reviewed and never edited" },
  ],
  caption: "One ask enters /do-it and is routed by its shape. A vague idea is brainstormed, then planned; a feature is planned; a bug is fixed and joins at ship. Build is work, then simplify, then an adversarial review. Ship commits, pushes and opens a pull request, and a watcher stays on CI until it is green. The token then waits at a locked gate: it opens only when you say go. A review comment rides the return chute back to Build. An external pull request leaves on the side tray and never enters the line.",
  body: `<div class="iso-stage" tabindex="0" role="group" aria-label="The LFG line. Keys 1, 2 and 3 send an idea, a feature or a bug. G turns the key and lands when the token waits at the gate. R sends a review comment back to Build.">${svg}<div class="lfg-controls"><button type="button" data-send="idea">Idea</button><button type="button" data-send="feature">Feature</button><button type="button" data-send="bug">Bug</button><button type="button" data-act="go">Go (land)</button><button type="button" data-act="review">Review comment</button></div><span role="status" aria-live="polite" data-status style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></span></div>`,
});
const themeBoot = `const root=document.body;const want=()=>{const q=new URLSearchParams(location.search).get("theme");if(q==="light"||q==="dark")return q;try{const t=window.parent.document.documentElement.dataset.theme;if(t==="light"||t==="dark")return t;}catch(e){}return "dark";};const apply=()=>{root.dataset.theme=want();};apply();try{new MutationObserver(apply).observe(window.parent.document.documentElement,{attributes:true,attributeFilter:["data-theme"]});}catch(e){}`;
mkdirSync(OUT, { recursive: true });
const page = k.pageHtml({ title: "LFG", theme: "dark", body: `<style>${PAGE_FIX}</style>${body}`, script: `${themeBoot}\n${kitScript()}\n${modelSource}\n${live}`, width: 1040 });
writeFileSync(join(OUT, "index.html"), page);
console.log(`wrote index.html ${(page.length / 1024).toFixed(0)} KB, ${R.items.length} items, scale ${P.scale.toFixed(3)}`);
if (AUDIT) A.auditOrExit(R, P, {});
console.log("stage0", stageOf("feature", 0).skill);
