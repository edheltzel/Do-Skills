/**
 * The Do Skills package as a factory. Pure numbers; the drawing and the
 * readout both read this module.
 *
 * Ideas arrive as raw ore. The global set is installed once per machine and
 * serves every line, so it hangs overhead as shared tool racks. Project skills
 * dock per stack, so they sit in a rack of swappable cartridges beside the
 * line. /do-it is the line itself: brainstorm, plan, work, simplify,
 * adversarial review, commit, then a crate (the pull request) that waits at a
 * gate which only opens when you say go.
 */

export const LOOP = [
  { id: "brainstorm", name: "do-brainstorm", station: "shape", does: "Decide what to build, not how." },
  { id: "plan", name: "do-plan", station: "shape", does: "Ordered units. You approve before the build." },
  { id: "work", name: "do-work", station: "work", does: "Run the plan one unit at a time." },
  { id: "simplify", name: "do-simplify", station: "polish", does: "Simplify the change without changing behaviour." },
  { id: "review", name: "do-adversarial-review", station: "gauge", does: "Hunt the diff for bugs. Reports, never edits." },
  { id: "commit", name: "do-commit", station: "stamp", does: "Commit, then push and open the pull request." },
];

export const GLOBAL_GROUPS = ["core", "loop", "workflow", "operations", "content"];
export const PROJECT_GROUPS = ["typescript", "frontend", "design", "backend", "tooling", "swift", "marketing"];

export const BELT_Y = 0;
export const BELT_Z = 9;
export const HOPPER_X = -78;
export const STATION_X = [-46, -22, 2, 26, 50, 74];
export const DOCK_X = 100;
export const GATE_X = 128;

/** One pebble's trip, in seconds: drop, ride the belt, become a crate, wait, leave. */
export const TRIP = 16;

export function pebbleAt(t) {
  const u = ((t % TRIP) + TRIP) % TRIP;
  if (u < 1.1) return { x: HOPPER_X + 6, y: BELT_Y, z: BELT_Z + 30 - u * 26, kind: "ore", phase: "dropping in" };
  const ride = (u - 1.1) / 9.4;
  if (ride < 1) {
    const x = HOPPER_X + 14 + ride * (DOCK_X - 8 - (HOPPER_X + 14));
    const passed = STATION_X.filter((sx) => sx < x).length;
    return { x, y: BELT_Y, z: BELT_Z + 2.2, kind: "ore", phase: passed ? LOOP[Math.min(passed, LOOP.length) - 1].name : "raw idea" };
  }
  const pack = (u - 10.5) / 2.2;
  if (pack < 1) return { x: DOCK_X + 4, y: BELT_Y, z: BELT_Z + 2.2 + pack * 4, kind: "crate", phase: "sealing the pull request" };
  const wait = (u - 12.7) / 2.1;
  if (wait < 1) return { x: DOCK_X + 10 + wait * 18, y: BELT_Y, z: BELT_Z + 6, kind: "crate", phase: "waiting at the gate" };
  const leave = (u - 14.8) / 1.2;
  return { x: GATE_X + 6 + leave * 22, y: BELT_Y, z: BELT_Z + 6, kind: "crate", phase: "landed", gone: leave > 0.85 };
}

export function readoutOf({ phase, group }) {
  if (group) return `${group.scope} · ${group.name} · ${group.count} skill${group.count === 1 ? "" : "s"}`;
  return phase;
}
