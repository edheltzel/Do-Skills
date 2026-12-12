/** Pure model of one /do-it run. Geometry and the page both read this. */

export const ROUTES = ["idea", "feature", "bug"];

/** Skill the token is inside, and the station it occupies, per route and stage. */
export const STAGES = {
  idea: [
    { id: "hopper", skill: "do-it", station: "hopper", ms: 700 },
    { id: "router", skill: "do-it", station: "router", ms: 900 },
    { id: "brainstorm", skill: "do-brainstorm", station: "shape", ms: 1400 },
    { id: "plan", skill: "do-plan", station: "shape", ms: 1400 },
    { id: "work", skill: "do-work", station: "work", ms: 1300 },
    { id: "simplify", skill: "do-simplify", station: "simplify", ms: 1100 },
    { id: "review", skill: "do-adversarial-review", station: "review", ms: 1300 },
    { id: "commit", skill: "do-commit", station: "seal", ms: 1100 },
    { id: "pr", skill: "do-commit", station: "pr", ms: 1000 },
    { id: "watch", skill: "do-git-pr-babysit", station: "watch", ms: 2200 },
    { id: "gate", skill: "do-commit", station: "gate", ms: 0 },
  ],
  feature: [
    { id: "hopper", skill: "do-it", station: "hopper", ms: 700 },
    { id: "router", skill: "do-it", station: "router", ms: 800 },
    { id: "plan", skill: "do-plan", station: "shape", ms: 1500 },
    { id: "work", skill: "do-work", station: "work", ms: 1400 },
    { id: "simplify", skill: "do-simplify", station: "simplify", ms: 1100 },
    { id: "review", skill: "do-adversarial-review", station: "review", ms: 1300 },
    { id: "commit", skill: "do-commit", station: "seal", ms: 1100 },
    { id: "pr", skill: "do-commit", station: "pr", ms: 1000 },
    { id: "watch", skill: "do-git-pr-babysit", station: "watch", ms: 2200 },
    { id: "gate", skill: "do-commit", station: "gate", ms: 0 },
  ],
  bug: [
    { id: "hopper", skill: "do-it", station: "hopper", ms: 700 },
    { id: "router", skill: "do-it", station: "router", ms: 800 },
    { id: "debug", skill: "do-debug", station: "bug", ms: 1600 },
    { id: "commit", skill: "do-commit", station: "seal", ms: 1100 },
    { id: "pr", skill: "do-commit", station: "pr", ms: 1000 },
    { id: "watch", skill: "do-git-pr-babysit", station: "watch", ms: 2200 },
    { id: "gate", skill: "do-commit", station: "gate", ms: 0 },
  ],
};

STAGES.fix = STAGES.feature.slice(STAGES.feature.findIndex((stage) => stage.id === "work"));

/** Side exit. An external PR never enters the line and is never edited. */
export const SIDE = { id: "side", skill: "do-git-pr-review", station: "tray", ms: 1600 };

/** Review comments return the token from Watch to Build (do-work). */
export const RETURN = { id: "return", skill: "do-git-pr-review-triage", station: "return", ms: 1600 };

export const stageOf = (route, index) => STAGES[route][Math.max(0, Math.min(STAGES[route].length - 1, index))];

export const TOUR_HOLD_MS = 2400;

export const stageCount = (route) => STAGES[route].length;

/** Where a run may stop for a decision that is the user's. */
export const stops = (route) => {
  const stages = STAGES[route];
  return {
    gate: stages.findIndex((stage) => stage.id === "gate"),
    watch: stages.findIndex((stage) => stage.id === "watch"),
  };
};

/** Accepted review fixes always go back to do-work; a bug run continues on the fix line. */
export const resumeRoute = (route) => (STAGES[route].some((stage) => stage.id === "work") ? route : "fix");

export const resumeAt = (route) => STAGES[resumeRoute(route)].findIndex((stage) => stage.id === "work");

export const readoutOf = (route, index, { returning = false, landed = false } = {}) => {
  if (landed) return "do-commit land · merged";
  if (returning) return `${RETURN.skill} · back to build`;
  const stage = stageOf(route, index);
  return `${stage.skill} · ${stage.id}`;
};

/** CI lamps: 0 pending, 1 running, 2 green. Watch spends its duration walking 0 → 2. */
export const lampsOf = (route, index, share) => {
  const stage = stageOf(route, index);
  if (stage.id === "watch") return share < 0.45 ? 1 : 2;
  const order = STAGES[route].findIndex((item) => item.id === "watch");
  if (index > order) return 2;
  return 0;
};

export const gateOpen = (route, index, { go = false, landed = false } = {}) => landed || (go && stageOf(route, index).id === "gate");
