const P = __P__;
const MARKS = __MARKS__;
const PIVOTS = __PIVOTS__;
const stageEl = document.querySelector(".iso-stage");
const svg = stageEl.querySelector("svg");
const carriage = svg.querySelector('[data-part="carriage"]');
const token = svg.querySelector('[data-part="token"]');
const gate = svg.querySelector('[data-part="gate"]');
const leaf = svg.querySelector('[data-part="leaf"]');
const key = svg.querySelector('[data-part="key"]');
const ram = svg.querySelector('[data-part="ram"]');
const wheel = svg.querySelector('[data-part="wheel"]');
const needle = svg.querySelector('[data-part="needle"]');
const sitNeedle = svg.querySelector('[data-part="sit-needle"]');
const sideToken = svg.querySelector('[data-part="side-token"]');
const lamps = [...svg.querySelectorAll('[data-part="lamp"]')];
const readout = document.querySelector("[data-readout]");
const status = document.querySelector("[data-status]");
const still = matchMedia("(prefers-reduced-motion: reduce)");

const screenOf = (p) => iso(p, P);
const ORIGIN = screenOf([0, 0, 1.2]);
const place = (el, p) => {
  const [x, y] = screenOf(p);
  el.setAttribute("transform", `translate(${(x - ORIGIN[0]).toFixed(2)} ${(y - ORIGIN[1]).toFixed(2)})`);
};

let route = "feature";
let index = 0;
let share = 0;
let returning = false;
let landed = false;
let go = false;
let side = 0;
let frame = 0;
let last = 0;
let visible = false;
let touring = !still.matches;
let idleTimer = 0;
let clock = 0;

const say = (text) => {
  if (readout.textContent !== text) readout.textContent = text;
};
const announce = (text) => {
  if (status.textContent !== text) status.textContent = text;
};

function pose() {
  const stageNow = stageOf(route, index);
  const here = MARKS[returning ? "return" : stageNow.station];
  const next = returning ? MARKS.work : MARKS[stageOf(route, Math.min(index + 1, stageCount(route) - 1)).station] || here;
  const at = here.map((v, i) => v + (next[i] - v) * (returning ? share : stageNow.ms ? share : 0));
  place(token, at);
  place(carriage, [at[0], MARKS.work[1], at[2]]);
  const angle = route === "bug" ? 26 : route === "idea" ? -26 : 0;
  if (gate) gate.setAttribute("transform", `rotate(${angle} ${PIVOTS.gate.join(" ")})`);
  if (leaf) leaf.style.opacity = gateOpen(route, index, { go, landed }) ? "0.15" : "1";
  if (key) key.setAttribute("transform", `rotate(${go || landed ? 80 : 0} ${PIVOTS.gate.join(" ")})`);
  const dip = stageNow.station === "work" ? Math.sin(Math.min(share, 1) * Math.PI) * 7 : 0;
  if (ram) ram.setAttribute("transform", `translate(0 ${dip.toFixed(2)})`);
  const spin = stageNow.station === "simplify" ? share * 240 : 0;
  if (wheel) wheel.setAttribute("transform", `rotate(${spin.toFixed(1)} ${PIVOTS.wheel.join(" ")})`);
  const lamp = lampsOf(route, index, share);
  lamps.forEach((el, i) => el.setAttribute("opacity", i < lamp ? "1" : "0.45"));
  sideToken.style.display = side > 0 ? "" : "none";
  if (side > 0) place(sideToken, MARKS.tray);
  const text = readoutOf(route, index, { returning, landed });
  say(text);
  stageEl.setAttribute("aria-valuetext", text);
}

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  const stageNow = stageOf(route, index);
  if (touring && !calm) clock += dt;
  const hold = stageNow.ms || (touring ? TOUR_HOLD_MS : 0);
  const dur = (returning ? RETURN.ms : hold) / 1000;
  if (dur > 0 && (touring ? !calm : true)) share += dt / dur;
  if (share >= 1) {
    share = 0;
    if (returning) {
      returning = false;
      index = resumeAt(route);
      route = resumeRoute(route);
    } else if (index < stageCount(route) - 1) index += 1;
    else if (touring) {
      index = 0;
      route = "feature";
      go = false;
      landed = false;
    }
  }
  pose();
  const stageDone = stageOf(route, index);
  const settled = !touring && share === 0 && (stageDone.ms === 0 || landed);
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}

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

function takeOver() {
  touring = false;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    touring = !still.matches;
    run();
  }, 3600);
  run();
}
function send(next) {
  takeOver();
  route = next;
  index = 0;
  share = 0;
  returning = false;
  landed = false;
  go = false;
  announce(readoutOf(route, 0));
  pose();
}
function act(name) {
  takeOver();
  if (name === "go" && stageOf(route, index).id === "gate") {
    go = true;
    landed = true;
    announce("do-commit land · merged");
  }
  if (name === "review" && stageOf(route, index).id === "watch") {
    returning = true;
    share = 0;
    announce(RETURN.skill);
  }
  pose();
}
stageEl.addEventListener("click", (event) => {
  const sendTo = event.target.closest("[data-send]");
  if (sendTo) send(sendTo.dataset.send);
  const action = event.target.closest("[data-act]");
  if (action) act(action.dataset.act);
});
stageEl.addEventListener("keydown", (event) => {
  const map = { 1: "idea", 2: "feature", 3: "bug", Digit1: "idea", Digit2: "feature", Digit3: "bug" };
  if (map[event.key]) {
    event.preventDefault();
    send(map[event.key]);
  }
  if (event.key === "g" || event.key === "G") act("go");
  if (event.key === "r" || event.key === "R") act("review");
});
if (still.matches) touring = false;
pose();
