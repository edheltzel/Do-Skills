const COURSE = __COURSE__;
const P = COURSE.P;
const PATHS = COURSE.paths;
const AT = COURSE.at;

const stageEl = document.querySelector(".iso-stage");
const svg = stageEl.querySelector("svg");
const slot = svg.querySelector('[data-slot="token"]');
const pebble = slot.querySelector('[data-part="pebble"]');
const crate = slot.querySelector('[data-part="crate"]');
const leaf = svg.querySelector('[data-part="gate.leaf"]');
const lamps = Object.fromEntries([...svg.querySelectorAll("[data-lamp]")].map((el) => [el.dataset.lamp, el]));
const readout = document.querySelector("[data-readout]");
const status = document.querySelector("[data-status]");
const still = matchMedia("(prefers-reduced-motion: reduce)");

const ORIGIN = iso([0, 0, 0], P);
const screenOf = (p) => iso(p, P);

const sample = (path, distance) => {
  const dist = path.dist;
  const pts = path.pts;
  const at = Math.max(0, Math.min(path.total, distance));
  let lo = 0;
  let hi = dist.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (dist[mid] < at) lo = mid + 1;
    else hi = mid;
  }
  const i = Math.max(1, lo);
  const span = dist[i] - dist[i - 1] || 1;
  const t = Math.max(0, Math.min(1, (at - dist[i - 1]) / span));
  const a = pts[i - 1];
  const b = pts[i];
  return [0, 1, 2].map((axis) => a[axis] + (b[axis] - a[axis]) * t);
};

const legOf = (name, from, to) => ({ name, path: PATHS[name], from, to });

const planOf = (name) => {
  if (name === "idea") return [legOf("idea", 0, PATHS.idea.total), legOf("loop", AT.ideaJoin, AT.gate)];
  if (name === "bug") return [legOf("bug", 0, PATHS.bug.total), legOf("loop", AT.bugJoin, AT.gate)];
  return [legOf("loop", AT.hopper, AT.gate)];
};

let route = "feature";
let index = 0;
let legs = planOf(route);
let leg = 0;
let distance = 0;
let waiting = false;
let going = false;
let returning = false;
let landed = false;
let touring = !still.matches;
let visible = false;
let frame = 0;
let last = 0;
let hold = 0;
let idleTimer = 0;

const say = () => {
  const text = readoutOf(route, index, { returning, landed });
  if (readout.textContent !== text) readout.textContent = text;
  if (status.textContent !== text) status.textContent = text;
  stageEl.setAttribute("aria-valuetext", text);
};

const stageNow = () => (returning ? RETURN : stageOf(route, index));

const light = () => {
  const stage = stageNow();
  const station = stage.station;
  const lit = new Set();
  if (station && station !== "hopper" && station !== "router" && station !== "tray") lit.add(station);
  if (station === "bug") lit.add("seal");
  if (waiting || going) lit.add("gate");
  for (const [name, el] of Object.entries(lamps)) el.classList.toggle("is-on", lit.has(name));
  const share = stage.id === "watch" ? Math.min(1, (distance - AT.pr) / Math.max(1, AT.watch - AT.pr)) : index > stops(route).watch ? 1 : 0;
  const level = lampsOf(route, returning ? stops(route).watch : index, share);
  svg.querySelectorAll("[data-ci]").forEach((el, i) => el.toggleAttribute("data-lit", i < level));
};

const place = () => {
  const here = legs[leg];
  if (!here) return;
  const world = sample(here.path, distance);
  const [x, y] = screenOf(world);
  const kind = here.name === "spur" || (here.name === "loop" && distance >= AT.seal - 1) ? "crate" : "pebble";
  pebble.style.display = kind === "pebble" ? "" : "none";
  crate.style.display = kind === "crate" ? "" : "none";
  slot.setAttribute("transform", `translate(${(x - ORIGIN[0]).toFixed(2)} ${(y - ORIGIN[1]).toFixed(2)})`);
  if (leaf) {
    const [gx, gy] = screenOf(COURSE.gate);
    leaf.setAttribute("transform", going || landed ? `rotate(-46 ${gx.toFixed(2)} ${gy.toFixed(2)})` : "");
  }
  light();
  say();
};

const arrive = () => {
  const here = legs[leg];
  if (here.name === "idea") index = 2;
  else if (here.name === "bug") index = 2;
  else if (here.name === "spur") {
    landed = true;
    going = false;
  } else if (returning && leg >= 1 && distance >= AT.work - 1) {
    returning = false;
    route = resumeRoute(route);
    index = resumeAt(route);
  } else {
    const marks = [
      ["plan", AT.plan],
      ["work", AT.work],
      ["simplify", AT.simplify],
      ["review", AT.review],
      ["commit", AT.seal],
      ["pr", AT.pr],
      ["watch", AT.watch],
    ];
    const stages = STAGES[route];
    for (const [id, at] of marks) {
      if (Math.abs(distance - at) < 3) {
        const found = stages.findIndex((stage) => stage.id === id);
        if (found >= 0) index = found;
      }
    }
    if (Math.abs(distance - AT.gate) < 3) {
      index = stages.findIndex((stage) => stage.id === "gate");
      waiting = true;
    }
  }
};

const speed = () => (still.matches ? 90 : 34);

const tick = (now) => {
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
  last = now;
  const here = legs[leg];
  if (waiting) {
    if (touring && !still.matches) {
      hold += dt * 1000;
      if (hold > TOUR_HOLD_MS) begin("feature");
    }
  } else if (here && !landed) {
    const dir = here.to >= here.from ? 1 : -1;
    distance += dir * speed() * dt;
    const done = dir > 0 ? distance >= here.to : distance <= here.to;
    if (done) {
      distance = here.to;
      arrive();
      if (!waiting && !landed && leg < legs.length - 1) {
        leg += 1;
        distance = legs[leg].from;
      }
    } else arrive();
  }
  place();
  const moving = !landed && (!waiting || (touring && !still.matches));
  frame = visible && moving ? requestAnimationFrame(tick) : 0;
};

const run = () => {
  if (!frame && visible) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
};

new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stageEl);

const takeOver = () => {
  touring = false;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    touring = !still.matches;
    run();
  }, 3600);
  run();
};

const begin = (next) => {
  route = next;
  index = 0;
  legs = planOf(route);
  leg = 0;
  distance = legs[0].from;
  waiting = false;
  going = false;
  returning = false;
  landed = false;
  hold = 0;
};

const send = (next) => {
  takeOver();
  begin(next);
  place();
};

const act = (name) => {
  takeOver();
  if (name === "go" && waiting && !going) {
    going = true;
    waiting = false;
    legs = [legOf("spur", 0, PATHS.spur.total)];
    leg = 0;
    distance = 0;
    place();
    run();
    return;
  }
  const onBelt = legs[leg] && legs[leg].name === "loop";
  if (name === "review" && onBelt && !returning && (distance >= AT.watch - 2 || waiting)) {
    returning = true;
    waiting = false;
    const from = waiting ? AT.gate : distance;
    legs = [legOf("loop", from, PATHS.loop.total), legOf("loop", 0, AT.work), legOf("loop", AT.work, AT.gate)];
    leg = 0;
    distance = from;
    place();
    run();
  }
};

stageEl.addEventListener("click", (event) => {
  const sendTo = event.target.closest("[data-send]");
  if (sendTo) send(sendTo.dataset.send);
  const action = event.target.closest("[data-act]");
  if (action) act(action.dataset.act);
});
stageEl.addEventListener("keydown", (event) => {
  const map = { 1: "idea", 2: "feature", 3: "bug" };
  if (map[event.key]) {
    event.preventDefault();
    send(map[event.key]);
  }
  if (event.key === "g" || event.key === "G") act("go");
  if (event.key === "r" || event.key === "R") act("review");
});

if (still.matches) touring = false;
begin("feature");
place();
