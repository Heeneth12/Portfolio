// A tiny, fully working neural network: 9 pixels → 4 hidden neurons → 2 outputs.
// Plain math, no libraries, so every number on screen is the real thing.

export const N_IN = 9;
export const N_HID = 4;
export const N_OUT = 2;
export const LABELS = ["Vertical", "Horizontal"] as const;

export type Weights = {
  w1: number[][]; // [hidden][input]
  b1: number[];
  w2: number[][]; // [output][hidden]
  b2: number[];
};

export type Forward = { x: number[]; h: number[]; z: number[]; p: number[] };

export type Grads = Weights & { dh: number[]; dz: number[] };

export type Sample = { pixels: number[]; label: 0 | 1; name: string };

const line = (cells: number[]) =>
  Array.from({ length: N_IN }, (_, i) => (cells.includes(i) ? 1 : 0));

export const SAMPLES: Sample[] = [
  { name: "Left bar", pixels: line([0, 3, 6]), label: 0 },
  { name: "Middle bar", pixels: line([1, 4, 7]), label: 0 },
  { name: "Right bar", pixels: line([2, 5, 8]), label: 0 },
  { name: "Top bar", pixels: line([0, 1, 2]), label: 1 },
  { name: "Middle row", pixels: line([3, 4, 5]), label: 1 },
  { name: "Bottom row", pixels: line([6, 7, 8]), label: 1 },
];

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function initWeights(seed: number): Weights {
  const r = rng(seed);
  const u = (s: number) => (r() * 2 - 1) * s;
  return {
    w1: Array.from({ length: N_HID }, () => Array.from({ length: N_IN }, () => u(1))),
    b1: Array.from({ length: N_HID }, () => u(0.5)),
    w2: Array.from({ length: N_OUT }, () => Array.from({ length: N_HID }, () => u(1.5))),
    b2: Array.from({ length: N_OUT }, () => 0),
  };
}

const sigmoid = (v: number) => 1 / (1 + Math.exp(-v));

export function forward(W: Weights, x: number[]): Forward {
  const h = W.w1.map((row, j) => sigmoid(row.reduce((s, w, i) => s + w * x[i], W.b1[j])));
  const z = W.w2.map((row, k) => row.reduce((s, w, j) => s + w * h[j], W.b2[k]));
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const sum = e.reduce((a, b) => a + b, 0);
  return { x, h, z, p: e.map((v) => v / sum) };
}

export const lossOf = (f: Forward, label: number) => -Math.log(Math.max(f.p[label], 1e-9));

// Backpropagation: the chain rule, one layer at a time, from the output back.
export function backward(W: Weights, f: Forward, label: number): Grads {
  const dz = f.p.map((p, k) => p - (k === label ? 1 : 0));
  const w2 = dz.map((d) => f.h.map((h) => d * h));
  const dh = f.h.map((_, j) => dz.reduce((s, d, k) => s + d * W.w2[k][j], 0));
  const dpre = dh.map((d, j) => d * f.h[j] * (1 - f.h[j]));
  const w1 = dpre.map((d) => f.x.map((x) => d * x));
  return { w1, b1: dpre, w2, b2: dz, dh, dz };
}

export function step(W: Weights, g: Grads, lr: number): Weights {
  const sub = (a: number[], b: number[]) => a.map((v, i) => v - lr * b[i]);
  return {
    w1: W.w1.map((row, j) => sub(row, g.w1[j])),
    b1: sub(W.b1, g.b1),
    w2: W.w2.map((row, k) => sub(row, g.w2[k])),
    b2: sub(W.b2, g.b2),
  };
}

export function lerpWeights(a: Weights, b: Weights, t: number): Weights {
  const l = (x: number[], y: number[]) => x.map((v, i) => v + (y[i] - v) * t);
  return {
    w1: a.w1.map((row, j) => l(row, b.w1[j])),
    b1: l(a.b1, b.b1),
    w2: a.w2.map((row, k) => l(row, b.w2[k])),
    b2: l(a.b2, b.b2),
  };
}

export function accuracy(W: Weights) {
  return SAMPLES.filter((s) => {
    const p = forward(W, s.pixels).p;
    return p[s.label] > p[1 - s.label];
  }).length;
}

export const avgLoss = (W: Weights) =>
  SAMPLES.reduce((s, x) => s + lossOf(forward(W, x.pixels), x.label), 0) / SAMPLES.length;
