import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as k from "../../../skills/global/content/anatomy/kit/iso-kit.mjs";
import * as G from "../../../skills/global/content/anatomy/kit/lathe.mjs";
import * as A from "../../../skills/global/content/anatomy/kit/audit.mjs";
import { BELT, PITCH, START, stations, cycleAt } from "./model.mjs";

const OUT = join(import.meta.dirname, "../../src/generated");
const width = 760, height = 520;
const plinth = { x: -134, y: -43, w: 298, d: 68, r: 7 };
const P = k.fitProjection([
  ...k.boxCorners(plinth, -13, 0), ...k.boxCorners({ x: -113, y: -37, w: 226, d: 48 }, 0, 128),
], width, height, { pad: 18, azimuth: 61, elevation: 26 });
const at = p => k.iso(p, P);
const path = points => k.pathOf(points.map(at), true);
const line = (d, tone = "lo") => k.lineSvg(d, { tone });
const dots = (points, size = 0.65) => k.dotsSvg(points.map(at), { size });
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const front = (x, y, z, w, h, r = 0) => path(k.roundedPlan({ x, y: z, w, d: h, r }, 4).map(([a, b]) => [a, y, b]));
const inlay = (d, material) => `<path class="${material}" d="${d}"/>`;
const R = A.recorder(P);
const hits = [];

function put(name, parts, options = {}) {
  const shapes = parts.map(({ shape }, i) => R.solid({ ...shape, name: i ? `${name}.${i}` : name }));
  R.put({ name, shapes, ...options, svg: parts.map(p => p.svg).join("") });
}

function slab(plan, z, h, { tone = "mid", material, detail = "", seam, bevel = 0 } = {}) {
  const steps = plan.r > 2 ? 5 : 3;
  const inner = (seam ? line(k.sideSeam(plan, seam, P, steps)) : "") + detail;
  const paths = k.slabOf(plan, z, h, P, steps, bevel);
  return { shape: A.slab(plan, z, h, {}, steps), svg: k.solidSvg(paths, { tone, className: material, inner }) };
}

function block(x, y, z, w, d, h, r, style) {
  return slab({ x: x - w / 2, y: y - d / 2, w, d, r }, z, h, style);
}

function turned(origin, axis, profile, { tone = "mid", material, detail = "" } = {}) {
  const frame = G.frameAlong(origin, axis);
  const paths = G.solidOf(profile, frame, P, { steps: 32 });
  return { shape: A.solid(frame, profile), svg: k.solidSvg(paths, { tone, className: material, inner: detail }) };
}

const upright = (x, y, z, profile, style) => turned([x, y, z], [0, 0, 1], profile, style);
const socket = (x, y, z, r) => line(k.sideRing([x, y, z], r, "y", P), "mid") + dots([[x, y, z]]);
const screws = (plan, inset, z) => {
  const points = k.corners(plan, inset);
  return line(points.map(([x, y]) => k.ring(x, y, 1.2, z, P, 12)).join("")) + dots(points.map(([x, y]) => [x, y, z]));
};

function bank(scope, index, part, centre, w, h) {
  const [x, y] = at(centre);
  const percent = (value, total) => Number((value * 100 / total).toFixed(3));
  hits.push({ scope, index, part, x: percent(x, width), y: percent(y, height), w: percent(w, width), h: percent(h, height) });
}

for (const [i, [x, y]] of k.corners(plinth, 12).entries()) {
  put(`stand.${i}`, [upright(x, y, -13, [[0, 7], [2, 7], [2, 5], [6, 5]], { tone: "lo", material: "rubber" })]);
}
put("plinth", [slab(plinth, -7, 7, {
  bevel: 1, seam: -5, detail: line(k.planOutline(k.insetPlan(plinth, 3), 0, P)) + screws(plinth, 6, 0),
})]);
const vents = (x, y, z, n) => range(n, i => inlay(front(x + i * 3, y, z, 1.3, 10, 0.65), "slot")).join("");
put("cabinet", [block(14, 0, 0, 272, 34, 27, 3, {
  bevel: 1, seam: 2, detail: vents(-116, 17, 9, 7) + vents(124, 17, 9, 7)
    + [-118, 146].map(x => socket(x, 17, 6, 1.3) + socket(x, 17, 22, 1.3)).join(""),
})]);
for (let i = 0; i < 7; i++) {
  const x = -77 + i * 30;
  const name = `drawer.${i}`;
  put(name, [
    block(x, 18, 4, 28.5, 2, 20, 0.8, { detail: line(front(x - 12, 19, 6, 24, 16, 1.3), "faint") + dots([[x - 10, 19, 14], [x + 10, 19, 14]]) }),
    block(x, 20.5, 14, 12, 3, 2.5, 0.6, { tone: "hi" }),
  ]);
  bank("project", i, name, [x, 20, 14], 57, 44);
}

const drumRadius = 6.5;
const drumZ = BELT - drumRadius;
const belt = { x: -122, y: -16, w: 272, d: 32, r: 0 };
const slats = range(32, i => {
  const x = belt.x - PITCH + i * 10;
  return k.planOutline({ x, y: -15, w: 1.2, d: 30, r: 0.4 }, BELT, P, 2);
}).join("");
const track = `<clipPath id="factory-band"><path d="${k.planOutline(belt, BELT, P)}"/></clipPath>
<g clip-path="url(#factory-band)"><g data-treads>${inlay(slats, "rib")}</g></g>`;
const axle = G.frameOf([belt.x, 0, drumZ], [0, 1, 0], [1, 0, 0], [0, 0, -1]);
const band = G.stadium(drumRadius, drumRadius, belt.w);
put("conveyor", [{
  shape: A.prism(axle, band, -16, 16),
  svg: k.solidSvg(G.prismOf(axle, band, -16, 16, P), { className: "rubber", inner: track }),
}]);
for (const x of [belt.x, belt.x + belt.w]) {
  const ring = k.sideRing([x, 20, drumZ], 3.6, "y", P);
  const notch = k.pathOf(k.roundedPlan({ x: -2.6, y: -0.55, w: 5.2, d: 1.1, r: 0.5 }, 4), true);
  const hub = `<g transform="${k.sideMatrix([x, 20], drumZ, P, "left")}">${inlay(notch, "slot shaft")}</g>`;
  put(`drum.${x}`, [
    turned([x, 16, drumZ], [0, 1, 0], [[0, 7], [2, 7], [2, 5], [4, 5]], { tone: "hi", detail: line(ring) + hub }),
  ]);
}
const ticks = k.sideTicks(-110, 140, 4, 5, 19, 38, [1.3, 2.4], P);
put("guide", [block(14, 17.5, 28, 256, 3, 10, 0.8, {
  detail: line(ticks.minor) + line(ticks.major, "mid") + range(9, i => socket(-106 + i * 30, 19, 32, 1.5)).join(""),
})]);

const hood = { x: 128, y: -20, w: 32, d: 40, r: 2 };
put("dispatch.back", [block(143, -18.5, 0, 30, 3, 78, 0.6)]);
put("dispatch.end", [block(158.5, 0, 0, 3, 34, 78, 0.6, {
  seam: 38, detail: range(7, i => inlay(path([[160, -9, 48 + 3 * i], [160, 9, 48 + 3 * i], [160, 9, 49 + 3 * i], [160, -9, 49 + 3 * i]]), "slot")).join(""),
})]);
const port = front(131, 20, 51, 23, 19, 2);
const branch = [[139, 20, 56], [139, 20, 65], [146, 20, 62]];
const fork = k.pathOf([branch[0], [139, 20, 60], [143, 20, 60], branch[2]].map(at)) + k.segment(branch[0], branch[1], P);
put("dispatch.door", [
  block(135, 18, 38, 12, 2, 4, 0.4),
  block(142.5, 18.5, 42, 29, 3, 36, 1, {
    detail: line(port) + line(fork, "hi") + dots(branch, 3) + [131, 154].map(x => socket(x, 20, 46, 1) + socket(x, 20, 74, 1)).join(""),
  }),
]);
put("dispatch.roof", [slab(hood, 78, 6, {
  seam: 80, bevel: 0.8, detail: screws(hood, 4, 84) + range(5, i => inlay(k.planOutline({ x: 137 + i * 3, y: -10, w: 1.4, d: 20, r: 0.7 }, 84, P, 3), "slot")).join(""),
})]);

const beamZ = 105;
const sealZ = beamZ - 6;
const xAt = i => (i - (stations.length - 1) / 2) * PITCH;
put("bridge", [block(0, -30, beamZ, 224, 15, 10, 2, { seam: beamZ + 2, bevel: 0.8 })]);
for (let i = 0; i < stations.length - 1; i++) {
  const x = xAt(i) + PITCH / 2;
  const name = `rack.${i}`;
  const top = { x: x - 14, y: -37, w: 28, d: 14, r: 1.5 };
  put(name, [
    slab(top, 115, 9, { seam: 121, bevel: 0.6, detail: screws(top, 2.4, 124) }),
    block(x, -30, 124, 16, 4, 2.5, 1, { material: "graphite" }),
  ]);
  bank("global", i, name, [x, -30, 122], 68, 44);
}

function dial(x) {
  const z = 111, y = 15;
  const ray = (angle, r) => [x + r * Math.sin(angle), y, z + r * Math.cos(angle)];
  const ticks = range(13, i => {
    const a = (i - 6) * Math.PI / 8;
    return k.segment(ray(a, 8), ray(a, i % 3 ? 7 : 5.6), P);
  });
  const scale = line(k.sideRing([x, y, z], 8, "y", P) + ticks.join(""), "hi");
  const pointer = k.lineSvg("M0 0L0 -5.5", { tone: "hi", free: "end", className: "needle" });
  const needle = `<g transform="${k.sideMatrix([x, y], z, P, "left")}">${pointer}</g>`;
  return turned([x, 10, z], [0, 1, 0], [[0, 8], [2, 8], [2, 9.5], [5, 9.5]], {
    tone: "hi", detail: scale + needle + dots([[x, y, z]], 1.7),
  });
}

function drive(x, id) {
  if (id === "head") return [
    block(x, -1, 115, 21, 19, 13, 2, { seam: 126, detail: vents(x - 6.5, 8.5, 115.5, 5) }),
    block(x, -1, 128, 15, 13, 2.5, 1, { material: "graphite" }),
  ];
  if (id === "test") return [dial(x)];
  if (id === "button") return [
    upright(x, 0, 115, [[0, 6], [3, 6], [7, 4]]),
    upright(x, 0, 122, [[0, 4], [8, 4], [9, 3]]),
  ];
  const r = id === "body" ? 5 : 8;
  const grip = G.frameAlong([x, 0, 115], [0, 0, 1]);
  return [upright(x, 0, 115, [[0, r], [11, r]], {
    detail: line(G.ribsOf(grip, 2, 9, r, 24, P, { seams: true })) + line(k.ring(x, 0, r - 1.5, 126, P)),
  })];
}

function press({ id, lift, height }, i) {
  const x = xAt(i);
  const base = { x: x - 10, y: -39, w: 20, d: 19, r: 2 };
  put(id + ".column", [
    slab(base, 0, 4, { detail: screws(base, 2.2, 4) }),
    block(x, -30, 4, 13, 13, beamZ - 4, 1.6, {
      seam: 95, detail: line(front(x - 3.5, -23.5, 11, 7, 77, 1.5)) + inlay(front(x - 1, -23.5, 14, 2, 71, 1), "slot"),
    }),
  ]);
  const wide = id === "head" || id === "chassis";
  const w = wide ? 24 : 20;
  const lamp = inlay(front(x - 4.5, 10, 108, 9, 3.5, 1.2), "lamp");
  put(id + ".arm", [
    block(x, -6.25, beamZ, w, 32.5, 10, 1.6, {
      bevel: 0.8, detail: (id === "test" ? "" : lamp + dots([[x - 7, 10, 110], [x + 7, 10, 110]]))
        + line(k.planOutline({ x: x - 6, y: -20, w: 12, d: 6, r: 1 }, 115, P)),
    }),
    ...drive(x, id),
  ], { station: i });
  put(id + ".bearing", [upright(x, 0, sealZ, [[0, 5], [3, 8], [6, 8]], { material: "graphite" })]);
  const tip = BELT + height + lift;
  const axis = G.frameAlong([x, 0, sealZ], [0, 0, -1]);
  const length = sealZ - tip - 6;
  const rod = G.rodOut(axis, 0, length, 2.6, P, { stroke: lift, steps: 24 });
  const clip = `factory-rod-${i}`;
  const slide = {
    shape: A.slide(axis, 0, length, 2.6),
    svg: `<clipPath id="${clip}"><path data-hold d="${rod.clip}"/></clipPath><g clip-path="url(#${clip})">${k.solidSvg(rod.paths, { tone: "mid" })}</g>`,
  };
  const shoe = wide || id === "cover" ? [
    block(x, 0, tip, wide ? 18 : 15, 12, 3, 1, { tone: "hi", material: "graphite" }),
    block(x, 0, tip + 3, 11, 8, 3, 1, { tone: "hi" }),
  ] : [upright(x, 0, tip, id === "test" ? [[0, 5], [2, 7], [6, 7]] : [[0, 4], [4, 5], [6, 5]], {
    tone: "hi", material: "graphite",
  })];
  put(id + ".tool", [...shoe, slide], { tool: i, move: [0, 0, -lift], ride: id });
}
stations.forEach(press);

function component(id, x) {
  const z = BELT;
  switch (id) {
    case "chassis":
      return [block(x, 0, z, 23, 16, 5, 3, {
        tone: "hi", bevel: 0.7, detail: inlay(front(x - 8, 8, z + 1, 16, 3, 1.5), "visor")
          + range(5, i => line(k.sideRing([x - 6 + i * 3, 8, z + 2.5], 0.85, "y", P, 10), "mid")).join(""),
      })];
    case "body":
      return [block(x, 0, z + 5, 16, 13, 8, 2, {
        tone: "hi", seam: z + 11, detail: inlay(front(x - 4, 6.5, z + 7, 8, 2, 1), "slot") + dots([[x - 5.5, 6.5, z + 8], [x + 5.5, 6.5, z + 8]]),
      })];
    case "head": {
      const eyes = [-5, 5].map(dx => inlay(front(x + dx - 1.6, 9, z + 17.5, 3.2, 6, 1.6), "eye")).join("");
      const ear = side => turned([x + side * 13, 0, z + 20], [side, 0, 0], [[0, 4], [1, 4], [1, 3], [2, 3]], { material: "graphite" });
      return [ear(-1), block(x, 0, z + 13, 26, 18, 15, 3, {
        tone: "hi", bevel: 0.8, detail: inlay(front(x - 10, 9, z + 15, 20, 11, 3), "visor") + eyes,
      }), ear(1)];
    }
    case "cover": {
      const lid = { x: x - 12, y: -8, w: 24, d: 16, r: 3 };
      return [slab(lid, z + 28, 3, { tone: "hi", bevel: 0.6, detail: screws(lid, 3, z + 31) + line(k.ring(x, 0, 4.5, z + 31, P)) })];
    }
    case "button":
      return [upright(x, 0, z + 31, [[0, 4], [2, 4], [3, 3]], { tone: "hi" })];
    case "test":
      return [];
  }
}

stations.forEach((station, i) => {
  const x = xAt(i);
  const mounted = stations.slice(0, i).flatMap(({ id }) => component(id, x));
  if (mounted.length) put(`robot.${i}`, mounted, { unit: i });
  const stock = component(station.id, x);
  if (stock.length) put(`load.${i}`, stock, {
    unit: i, ride: "stock" + i, move: [0, 0, station.lift],
  });
});

const presses = range(13, i => {
  const { tools } = cycleAt(i / 20);
  const shares = {};
  stations.forEach(({ id, lift }, n) => {
    shares[id] = tools[n].down / lift;
    shares["stock" + n] = tools[n].stock / lift;
  });
  return { label: `press ${i}`, shares };
});
const pressPass = A.settle(R, P, { states: [0, ...presses] });
const transfer = R.items.map(item => item.unit !== undefined
  ? { ...item, move: [PITCH, 0, 0], ride: "belt" } : item);
const travel = range(11, i => ({ label: `belt ${i}`, shares: { belt: i / 10 } }));
const beltPass = A.overlapsOf(transfer, P, { states: travel });
const overlaps = {
  ...pressPass.overlaps,
  pairs: [...pressPass.overlaps.pairs, ...beltPass.pairs],
  states: [...pressPass.states, ...travel],
};
const fixed = R.items.map(item => ({ ...item, move: [0, 0, 0] }));
const { keys } = A.orderKeys(fixed, overlaps);
fixed.forEach((item, i) => item.key = keys[i]);
if (process.argv.includes("--audit")) {
  const solids = transfer.flatMap(({ shapes, move, ride }) => shapes.map(shape => ({ ...shape, move, ride })));
  const collisions = travel.flatMap(state => A.solidClearances(solids, { state }));
  const { problems } = A.depthOrder(fixed, P, { overlaps });
  if (collisions.length || problems.length) throw new Error(JSON.stringify({ collisions, problems }, null, 2));
  console.log(`belt: ${travel.length} poses, no collisions; fixed paint order verified in ${overlaps.states.length} poses`);
}
const ordered = fixed.sort((a, b) => a.key - b.key);
const body = ordered.map(({ name, unit, tool, station, svg }) => k.groupSvg(svg, {
  "data-part": name, "data-unit": unit, "data-tool": tool, "data-station": station,
  class: (unit ?? station) === START ? "is-current" : undefined,
}));
body.unshift(`<path class="iso-halo" d="${k.haloOf(plinth, -13, 4, P)}"/>`);
const svg = k.figureSvg({
  width, height, body,
  label: "Six workstations assemble small robots on a conveyor. Follow the amber robot from the first idea to a finished change. The top tool racks hold global skills and the drawers hold project skills.",
});
const axes = { pitch: k.axisVector(P, [PITCH, 0, 0]), rise: k.axisVector(P, [0, 0, 1])[1] };
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "factory.svg"), svg);
writeFileSync(join(OUT, "factory-live.mjs"), `export const axes = ${JSON.stringify(axes)};
export const partCount = ${ordered.length};
export const hits = ${JSON.stringify(hits, null, 2)};
`);
console.log(`factory: ${ordered.length} assemblies, ${hits.length} skill groups, ${svg.length} bytes`);
A.auditOrExit(R, P, { frames: presses });
