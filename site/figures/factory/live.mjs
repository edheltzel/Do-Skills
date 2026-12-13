import { BEAT, START, cycleAt, stations } from "./model.mjs";
import { bindSound, playSound, quiet, resumeSound } from "./sound.mjs";
import { axes } from "../../src/generated/factory-live.mjs";

export function mountFactory() {
  const stage = document.querySelector("[data-factory]");
  if (!stage) return;
  const svg = stage.querySelector(".iso-svg");
  const belt = svg.querySelector("[data-treads]");
  const shafts = svg.querySelectorAll(".shaft");
  const needle = svg.querySelector(".needle");
  const controls = stage.querySelector("[data-controls]");
  const toggle = controls.querySelector("[data-toggle]");
  const readout = stage.querySelector("[data-readout]");
  const captions = stage.querySelector("[data-steps]");
  const steps = captions.querySelectorAll("[data-step]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cells = stations.map((_, i) => {
    const tool = svg.querySelector(`[data-tool="${i}"]`);
    return {
      tool, clip: tool.querySelector("[data-hold]"),
      arm: svg.querySelector(`[data-station="${i}"]`),
      robot: svg.querySelector(`[data-part="robot.${i}"]`),
      stock: svg.querySelector(`[data-part="load.${i}"]`),
    };
  });
  let beat = START + 0.61;
  let active = -1;
  let lastCue;
  let playing = true;
  let visible = false;
  let frame = 0, last = 0;
  let hover, focus;

  function select(index) {
    active = index;
    cells.forEach(({ robot, stock, arm }, i) => {
      for (const el of [robot, stock, arm]) el?.classList.toggle("is-current", i === index);
      steps[i].hidden = i !== index;
    });
  }

  const move = (el, x, y) => el.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  function draw(sound = playSound) {
    const { index, travel, tools } = cycleAt(beat);
    if (index !== active) select(index);
    const station = stations[index];
    const cue = travel > 0 ? "belt" : tools[index].down === station.lift ? station.id : null;
    if (cue && cue !== lastCue) sound(cue);
    lastCue = cue;
    const dx = travel * axes.pitch[0], dy = travel * axes.pitch[1];
    move(belt, dx, dy);
    for (const shaft of shafts) shaft.setAttribute("transform", `rotate(${360 * travel})`);
    cells.forEach(({ tool, clip, robot, stock }, i) => {
      const { down, feed, power, stock: lift } = tools[i];
      move(tool, 0, -down * axes.rise);
      move(clip, 0, down * axes.rise);
      if (robot) {
        move(robot, dx, dy);
        if (stations[i].id === "test") {
          robot.style.setProperty("--power", power);
          needle.setAttribute("transform", `rotate(${down * 10 - 60})`);
        }
      }
      if (stock) {
        move(stock, dx, dy + lift * axes.rise);
        stock.style.opacity = feed;
      }
    });
  }

  function tick(now) {
    if (last) beat += Math.min((now - last) / 1000, 1 / 30) / BEAT;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const hit = hover || focus;
    svg.querySelector(".is-hot")?.classList.remove("is-hot");
    if (hit) svg.querySelector(`[data-part="${hit.dataset.part}"]`).classList.add("is-hot");
    captions.setAttribute("aria-live", playing && !reduced.matches ? "off" : "polite");
    toggle.hidden = reduced.matches;
    toggle.setAttribute("aria-label", playing ? "Pause assembly line" : "Play assembly line");
    toggle.dataset.playing = playing;
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && playing && !reduced.matches && !hit && !document.hidden) frame = requestAnimationFrame(tick);
    else quiet();
  }

  function step(by) {
    playing = false;
    beat = (active + by + cells.length) % cells.length + 0.34;
    sync();
    draw(resumeSound);
  }
  toggle.addEventListener("click", () => {
    playing = !playing;
    if (playing) resumeSound();
    sync();
  });
  for (const button of controls.querySelectorAll("[data-by]")) {
    button.addEventListener("click", () => step(Number(button.dataset.by)));
  }
  controls.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  });
  for (const hit of stage.querySelectorAll(".factory-hit")) {
    function showDetails(open) {
      hit.setAttribute("aria-expanded", String(open));
      readout.hidden = !open;
      readout.textContent = open ? hit.getAttribute("aria-label") : "";
    }
    hit.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { hover = hit; sync(); } });
    hit.addEventListener("pointerleave", () => { hover = null; sync(); });
    hit.addEventListener("focus", () => { focus = hit; sync(); });
    hit.addEventListener("blur", () => { focus = null; showDetails(false); sync(); });
    hit.addEventListener("click", () => {
      hit.focus({ preventScroll: true });
      showDetails(readout.hidden);
      resumeSound("drawer");
    });
    hit.addEventListener("keydown", e => { if (e.key === "Escape") showDetails(false); });
  }
  bindSound(controls.querySelector("[data-sound]"));
  controls.hidden = false;
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  draw();
  sync();
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  }).observe(svg);
}
