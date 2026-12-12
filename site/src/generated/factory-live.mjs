export function mountFactory() {
const TRIP = 16;
const SHIFT = { x: [1.6533, 0.7889], z: [0.0000, -1.8867] };
const OX = -64, OZ = 11.2;
const LOOP = ["do-brainstorm","do-plan","do-work","do-simplify","do-adversarial-review","do-commit"];
const LAMPS = ["shape.lamp","plan.lamp","work.lamp","polish.lamp","gauge.lamp","stamp.lamp"];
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
  let x = -72;
  let z = 39;
  let kind = "ore";
  phase = "dropping in";
  if (u < 1.1) { z = 39 - u * 26; }
  else if (u < 10.5) {
    const ride = (u - 1.1) / 9.4;
    x = -64 + ride * 156;
    z = 11.2;
    const passed = [-46,-22,2,26,50,74].filter((sx) => sx < x).length;
    phase = passed ? LOOP[Math.min(passed, LOOP.length) - 1] : "raw idea";
  } else if (u < 12.7) {
    x = 104; z = 11.2 + ((u - 10.5) / 2.2) * 4; kind = "crate"; phase = "sealing the pull request";
  } else if (u < 14.8) {
    x = 110 + ((u - 12.7) / 2.1) * 18; z = 15; kind = "crate"; phase = "waiting at the gate";
  } else {
    const leave = (u - 14.8) / 1.2;
    x = 134 + leave * 22; z = 15; kind = "crate"; phase = leave > 0.85 ? "landed" : "through the gate";
  }
  const node = kind === "crate" ? crate : pebble;
  if (pebble) pebble.style.display = kind === "ore" ? "" : "none";
  if (crate) crate.style.display = kind === "crate" ? "" : "none";
  if (node) node.setAttribute("transform", "translate(" + ((x - OX) * SHIFT.x[0] + (z - OZ) * SHIFT.z[0]).toFixed(2) + " " + ((x - OX) * SHIFT.x[1] + (z - OZ) * SHIFT.z[1]).toFixed(2) + ")");
  if (say && !stage.dataset.group) say.textContent = phase;
  const lamp = kind === "ore" && u >= 1.1 ? LAMPS[[-46,-22,2,26,50,74].filter((sx) => sx < x + 6).length - 1] : null;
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

}
export const partCount = 164;
export const hits = [{"name":"core","scope":"global","part":"rack.core","x":282.9,"y":117.8,"w":66.9,"h":34},{"name":"loop","scope":"global","part":"rack.loop","x":345.8,"y":147.8,"w":66.9,"h":34},{"name":"workflow","scope":"global","part":"rack.workflow","x":408.6,"y":177.8,"w":66.9,"h":34},{"name":"operations","scope":"global","part":"rack.operations","x":471.4,"y":207.8,"w":66.9,"h":34},{"name":"content","scope":"global","part":"rack.content","x":534.3,"y":237.7,"w":66.9,"h":34},{"name":"typescript","scope":"project","part":"cart.typescript","x":246.2,"y":164.5,"w":40.7,"h":21.2},{"name":"frontend","scope":"project","part":"cart.frontend","x":222.4,"y":178.6,"w":40.7,"h":21.2},{"name":"design","scope":"project","part":"cart.design","x":198.6,"y":192.6,"w":40.7,"h":21.2},{"name":"backend","scope":"project","part":"cart.backend","x":174.8,"y":206.6,"w":40.7,"h":21.2},{"name":"tooling","scope":"project","part":"cart.tooling","x":151,"y":220.6,"w":40.7,"h":21.2},{"name":"swift","scope":"project","part":"cart.swift","x":127.2,"y":234.6,"w":40.7,"h":21.2},{"name":"marketing","scope":"project","part":"cart.marketing","x":103.3,"y":248.7,"w":40.7,"h":21.2}];
