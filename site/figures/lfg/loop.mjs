/**
 * The closed belt of one /do-it run, in world units. x right, y toward the
 * viewer, z up. Stations sit on the centreline; the page samples the same
 * centreline the belt is drawn from.
 */

export const BELT_Z = 8;
export const BELT_R = 2.6;
export const HALF_W = 7.4;

export const TOP_Y = -15;
export const BOTTOM_Y = 17;
export const LEFT_X = -78;
export const RIGHT_X = 86;

export const TOP = [
  ["plan", -52],
  ["work", -22],
  ["simplify", 8],
  ["review", 38],
  ["seal", 68],
];

export const BOTTOM = [
  ["pr", 58],
  ["watch", 16],
  ["return", -30],
];

export const SPUR_JOIN = [-6, BOTTOM_Y];
export const GATE = [-6, 46];

const ARC = 11;

const arc = (cx, cy, r, from, to, steps = ARC) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, BELT_Z];
  });

const line = (a, b, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] ?? BELT_Z) + ((b[2] ?? BELT_Z) - (a[2] ?? BELT_Z)) * t];
  });

/** Centreline, closed, starting at the left of the top straight. */
export const LOOP = [
  ...line([LEFT_X, TOP_Y, BELT_Z], [RIGHT_X, TOP_Y, BELT_Z], 28),
  ...arc(RIGHT_X, 1, 16, -Math.PI / 2, Math.PI / 2).slice(1),
  ...line([RIGHT_X, BOTTOM_Y, BELT_Z], [LEFT_X, BOTTOM_Y, BELT_Z], 28).slice(1),
  ...arc(LEFT_X, 1, 16, Math.PI / 2, (Math.PI * 3) / 2).slice(1, -1),
];

const nearest = (path, point) => {
  let best = 0;
  let gap = Infinity;
  path.forEach((p, i) => {
    const d = (p[0] - point[0]) ** 2 + (p[1] - point[1]) ** 2;
    if (d < gap) {
      gap = d;
      best = i;
    }
  });
  return best;
};

export const STOPS = {
  plan: nearest(LOOP, [TOP[0][1], TOP_Y]),
  work: nearest(LOOP, [TOP[1][1], TOP_Y]),
  simplify: nearest(LOOP, [TOP[2][1], TOP_Y]),
  review: nearest(LOOP, [TOP[3][1], TOP_Y]),
  seal: nearest(LOOP, [TOP[4][1], TOP_Y]),
  pr: nearest(LOOP, [BOTTOM[0][1], BOTTOM_Y]),
  watch: nearest(LOOP, [BOTTOM[1][1], BOTTOM_Y]),
  return: nearest(LOOP, [BOTTOM[2][1], BOTTOM_Y]),
  spur: nearest(LOOP, SPUR_JOIN),
};

/** Brainstorm hopper feeds the belt just before plan. */
export const IDEA = [
  ...line([-66, -40, 22], [-60, -28, 14], 5),
  ...line([-60, -28, 14], [TOP[0][1] - 12, TOP_Y, BELT_Z], 6).slice(1),
];

/** A bug joins the top straight just before the commit stamp. */
export const BUG = [
  ...line([TOP[4][1] - 6, -44, 20], [TOP[4][1] - 8, -30, 13], 5),
  ...line([TOP[4][1] - 8, -30, 13], [TOP[4][1] - 10, TOP_Y, BELT_Z], 6).slice(1),
];

/** Exit spur, from the bottom straight out to the gate. */
export const SPUR = [...line([SPUR_JOIN[0], SPUR_JOIN[1] + HALF_W + 1, BELT_Z], [GATE[0], GATE[1], BELT_Z], 7)];

export const pack = (points) => {
  const dist = [0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    dist.push(dist[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  return { pts: points.map((p) => p.map((n) => Math.round(n * 100) / 100)), dist: dist.map((n) => Math.round(n * 100) / 100), total: Math.round(dist[dist.length - 1] * 100) / 100 };
};
