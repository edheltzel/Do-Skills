export const PITCH = 40;
export const BELT = 40;
export const BEAT = 2.6;
export const START = 2;
export const stations = [
  { id: "chassis", height: 5, lift: 24, action: "Set the base" },
  { id: "body", height: 13, lift: 24, action: "Fit the body" },
  { id: "head", height: 28, lift: 18, action: "Place the head" },
  { id: "cover", height: 31, lift: 17, action: "Press the lid" },
  { id: "test", height: 36, lift: 12, action: "Test the eyes" },
  { id: "button", height: 34, lift: 16, action: "Stamp the seal" },
];

const ease = (t, start, end) => {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
};

export function cycleAt(beat) {
  const index = Math.floor(beat);
  const t = beat - index;
  const travel = ease(t, 0.62, 1);
  const tools = stations.map(({ lift }, i) => {
    const local = t - i * 0.012;
    const press = ease(local, 0.06, 0.27);
    const release = ease(local, 0.34, 0.55);
    return {
      down: lift * (press - release),
      stock: lift * (1 - press),
      feed: ease(local, 0, 0.08),
      power: ease(local, 0.21, 0.27),
    };
  });
  return { index: index % stations.length, travel, tools };
}
