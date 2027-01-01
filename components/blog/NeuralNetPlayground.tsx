"use client";

import { useEffect, useMemo, useState } from "react";
import * as net from "./tiny-net";

type Phase = "idle" | "fwd1" | "fwd2" | "result" | "back2" | "back1" | "update" | "done";

const SEED = 2;
const LR = 2;
const DUR: Partial<Record<Phase, number>> = { fwd1: 1200, fwd2: 1100, back2: 1100, back1: 1100, update: 900 };
const NEXT: Partial<Record<Phase, Phase>> = { fwd1: "fwd2", fwd2: "result", back2: "back1", back1: "update" };

// Layout (SVG viewBox units)
const W_ = 600;
const H_ = 330;
const X_IN = 70;
const X_HID = 300;
const X_OUT = 470;
const col = (n: number, gap: number) => Array.from({ length: n }, (_, i) => 172 + (i - (n - 1) / 2) * gap);
const Y_IN = col(net.N_IN, 32);
const Y_HID = col(net.N_HID, 58);
const Y_OUT = col(net.N_OUT, 96);

const POS = "#0ea5e9"; // sky-500: strengthens the signal
const NEG = "#f43f5e"; // rose-500: weakens the signal
const BLAME = "#f59e0b"; // amber-500: error flowing backwards

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const maxAbs = (m: number[][]) => Math.max(1e-9, ...m.flat().map(Math.abs));
const pct = (v: number) => `${Math.round(v * 100)}%`;

function Pixels({ pixels, size, onToggle }: { pixels: number[]; size: number; onToggle?: (i: number) => void }) {
  return (
    <div className="grid grid-cols-3 gap-0.5" style={{ width: size * 3 + 4 }}>
      {pixels.map((v, i) =>
        onToggle ? (
          <button
            key={i}
            type="button"
            aria-label={`Pixel ${i + 1} ${v ? "on" : "off"}`}
            onClick={() => onToggle(i)}
            style={{ width: size, height: size }}
            className={`rounded-[3px] border transition-colors ${
              v
                ? "border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100"
                : "border-zinc-300 bg-white hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            }`}
          />
        ) : (
          <span
            key={i}
            style={{ width: size, height: size }}
            className={`rounded-[2px] ${v ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-200 dark:bg-zinc-800"}`}
          />
        ),
      )}
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <span className="text-zinc-400">train to see the curve</span>;
  const w = 140;
  const h = 32;
  const max = Math.max(...values, 0.1);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - (v / max) * (h - 2) - 1}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label="Loss going down over training" className="overflow-visible">
      <polyline points={pts} fill="none" stroke={BLAME} strokeWidth={1.75} strokeLinejoin="round" />
    </svg>
  );
}

export default function NeuralNetPlayground() {
  const [W, setW] = useState(() => net.initWeights(SEED));
  const [nextW, setNextW] = useState<net.Weights | null>(null);
  const [pixels, setPixels] = useState(net.SAMPLES[0].pixels);
  const [label, setLabel] = useState<0 | 1>(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [t, setT] = useState(0);
  const [steps, setSteps] = useState(0);
  const [history, setHistory] = useState(() => [net.avgLoss(net.initWeights(SEED))]);
  const [pendingHistory, setPendingHistory] = useState<number[]>([]);
  const [afterUpdate, setAfterUpdate] = useState<Phase>("done");
  const [trainCursor, setTrainCursor] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // The real math for whatever is on the grid right now.
  const fwd = useMemo(() => net.forward(W, pixels), [W, pixels]);
  const grads = useMemo(() => net.backward(W, fwd, label), [W, fwd, label]);
  const loss = net.lossOf(fwd, label);
  const guess = fwd.p[0] >= fwd.p[1] ? 0 : 1;

  // Drive the animation: tick t from 0 → 1, then move to the next phase.
  useEffect(() => {
    const d = DUR[phase];
    if (!d) return;
    const dur = reduceMotion ? 1 : d;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = clamp01((now - start) / dur);
      setT(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (phase === "update" && nextW) {
        setW(nextW);
        setNextW(null);
        setHistory((h) => [...h, ...pendingHistory]);
        setPendingHistory([]);
        setPhase(afterUpdate);
      } else {
        setPhase(NEXT[phase] ?? "idle");
      }
      setT(0);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const busy = phase in DUR;
  const shown = phase === "update" && nextW ? net.lerpWeights(W, nextW, ease(t)) : W;
  const et = ease(t);

  // How "lit" each layer is at this moment of the animation.
  const hidLevel = phase === "idle" ? 0 : phase === "fwd1" ? clamp01((t - 0.55) / 0.45) : 1;
  const outLevel = phase === "idle" || phase === "fwd1" ? 0 : phase === "fwd2" ? clamp01((t - 0.55) / 0.45) : 1;
  const hidVals = fwd.h.map((v) => v * hidLevel);
  const outVals = fwd.p.map((v) => v * outLevel);

  const g1 = maxAbs(grads.w1);
  const g2 = maxAbs(grads.w2);
  const delta1 = nextW ? nextW.w1.map((r, j) => r.map((v, i) => v - W.w1[j][i])) : null;
  const delta2 = nextW ? nextW.w2.map((r, k) => r.map((v, j) => v - W.w2[k][j])) : null;
  const d1 = delta1 ? maxAbs(delta1) : 1;
  const d2 = delta2 ? maxAbs(delta2) : 1;

  const stopIfStale = () => {
    if (!busy) setPhase("idle");
  };

  const choose = (i: number) => {
    if (busy) return;
    setPixels(net.SAMPLES[i].pixels);
    setLabel(net.SAMPLES[i].label);
    setPhase("idle");
  };

  const toggle = (i: number) => {
    if (busy) return;
    setPixels((p) => p.map((v, k) => (k === i ? 1 - v : v)));
    stopIfStale();
  };

  const primary = () => {
    if (phase === "idle" || phase === "done") setPhase("fwd1");
    else if (phase === "result") {
      const w = net.step(W, grads, LR);
      setNextW(w);
      setPendingHistory([net.avgLoss(w)]);
      setSteps((s) => s + 1);
      setAfterUpdate("done");
      setPhase("back2");
    }
  };

  const train = (n: number) => {
    if (busy) return;
    let w = W;
    const h: number[] = [];
    for (let i = 0; i < n; i++) {
      const s = net.SAMPLES[(trainCursor + i) % net.SAMPLES.length];
      w = net.step(w, net.backward(w, net.forward(w, s.pixels), s.label), LR);
      h.push(net.avgLoss(w));
    }
    setTrainCursor((c) => c + n);
    setSteps((s) => s + n);
    setNextW(w);
    setPendingHistory(h);
    setAfterUpdate("idle");
    setPhase("update");
  };

  const reset = () => {
    if (busy) return;
    const w = net.initWeights(SEED);
    setW(w);
    setHistory([net.avgLoss(w)]);
    setSteps(0);
    setTrainCursor(0);
    setPhase("idle");
  };

  const caption: Record<Phase, string> = {
    idle: "Pick a pattern, or click the pixels to draw your own, then run a forward pass. Line thickness is a weight's strength: blue weights boost a signal, red ones suppress it.",
    fwd1: "Forward pass. Each lit pixel sends its value down every connection, multiplied by that connection's weight. Dark pixels send nothing.",
    fwd2: "Each hidden neuron adds up everything it received, squashes the total to between 0 and 1, and passes it on to the outputs.",
    result:
      guess === label
        ? `It says ${net.LABELS[guess]} with ${pct(fwd.p[guess])}. That's right, but the loss is ${loss.toFixed(2)}, so it can still be more confident. Backpropagate to improve it.`
        : `It says ${net.LABELS[guess]} (${pct(fwd.p[guess])}), but the answer is ${net.LABELS[label]}. Wrong! The loss is ${loss.toFixed(2)}. Backpropagate to find out which weights to blame.`,
    back2: "Backpropagation. The error starts at the outputs and flows backwards. The bigger the dot, the more that connection is to blame.",
    back1: "The blame keeps flowing back to the first layer. Connections from dark pixels carried no signal, so they get no blame and won't change.",
    update: "Gradient descent: every weight takes a small step in whichever direction makes the loss smaller. Watch the lines change.",
    done: "Weights updated. Run the same pattern again and it will be a bit more sure of itself. Or hit Train ×20 to go through all six patterns.",
  };

  const primaryLabel = busy ? "Running…" : phase === "result" ? "Backpropagate ↩" : phase === "done" ? "Run it again ▶" : "Run forward pass ▶";
  const showProbs = outLevel > 0;
  const correctCount = net.accuracy(shown);

  return (
    <figure className="not-prose my-10 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:p-5">
      <svg viewBox={`0 0 ${W_} ${H_}`} className="h-auto w-full select-none" role="img" aria-label="Animated neural network with 9 pixel inputs, 4 hidden neurons and 2 outputs">
        <g className="fill-zinc-400 text-[11px] uppercase tracking-wider" textAnchor="middle">
          <text x={X_IN} y={14}>pixels</text>
          <text x={X_HID} y={14}>hidden</text>
          <text x={X_OUT} y={14}>output</text>
        </g>

        {/* Connections: input → hidden */}
        {shown.w1.map((row, j) =>
          row.map((w, i) => {
            const active = (phase === "fwd1" && pixels[i] > 0) || phase === "back1";
            return (
              <line
                key={`a${j}-${i}`}
                x1={X_IN + 10} y1={Y_IN[i]} x2={X_HID - 15} y2={Y_HID[j]}
                stroke={w >= 0 ? POS : NEG}
                strokeWidth={0.5 + Math.min(Math.abs(w), 3) * 1.1}
                strokeOpacity={active ? 0.6 : 0.22}
              />
            );
          }),
        )}
        {/* Connections: hidden → output */}
        {shown.w2.map((row, k) =>
          row.map((w, j) => (
            <line
              key={`b${k}-${j}`}
              x1={X_HID + 15} y1={Y_HID[j]} x2={X_OUT - 15} y2={Y_OUT[k]}
              stroke={w >= 0 ? POS : NEG}
              strokeWidth={0.5 + Math.min(Math.abs(w), 3) * 1.1}
              strokeOpacity={phase === "fwd2" || phase === "back2" ? 0.6 : 0.25}
            />
          )),
        )}

        {/* Weight changes flash amber while they update */}
        {phase === "update" && delta1 &&
          delta1.map((row, j) =>
            row.map((d, i) =>
              Math.abs(d) / d1 > 0.05 ? (
                <line key={`u1${j}-${i}`} x1={X_IN + 10} y1={Y_IN[i]} x2={X_HID - 15} y2={Y_HID[j]} stroke={BLAME} strokeWidth={3} strokeOpacity={(Math.abs(d) / d1) * Math.sin(Math.PI * t) * 0.8} />
              ) : null,
            ),
          )}
        {phase === "update" && delta2 &&
          delta2.map((row, k) =>
            row.map((d, j) =>
              Math.abs(d) / d2 > 0.05 ? (
                <line key={`u2${k}-${j}`} x1={X_HID + 15} y1={Y_HID[j]} x2={X_OUT - 15} y2={Y_OUT[k]} stroke={BLAME} strokeWidth={3} strokeOpacity={(Math.abs(d) / d2) * Math.sin(Math.PI * t) * 0.8} />
              ) : null,
            ),
          )}

        {/* Signals travelling forward */}
        {phase === "fwd1" &&
          W.w1.map((row, j) =>
            row.map((w, i) => {
              if (!pixels[i]) return null;
              const p = clamp01(et / 0.85);
              return (
                <circle key={`p1${j}-${i}`} cx={X_IN + (X_HID - X_IN) * p} cy={Y_IN[i] + (Y_HID[j] - Y_IN[i]) * p} r={2 + Math.min(Math.abs(w), 2.5) * 1.4} fill={w >= 0 ? POS : NEG} opacity={p < 1 ? 0.95 : 0} />
              );
            }),
          )}
        {phase === "fwd2" &&
          W.w2.map((row, k) =>
            row.map((w, j) => {
              const p = clamp01(et / 0.85);
              const s = Math.abs(w * fwd.h[j]);
              return (
                <circle key={`p2${k}-${j}`} cx={X_HID + (X_OUT - X_HID) * p} cy={Y_HID[j] + (Y_OUT[k] - Y_HID[j]) * p} r={1.5 + Math.min(s, 2.5) * 1.8} fill={w >= 0 ? POS : NEG} opacity={p < 1 ? 0.95 : 0} />
              );
            }),
          )}

        {/* Blame travelling backward */}
        {phase === "back2" &&
          grads.w2.map((row, k) =>
            row.map((g, j) => {
              const p = clamp01(et / 0.85);
              const m = Math.abs(g) / g2;
              return m < 0.04 ? null : (
                <circle key={`g2${k}-${j}`} cx={X_OUT + (X_HID - X_OUT) * p} cy={Y_OUT[k] + (Y_HID[j] - Y_OUT[k]) * p} r={1.5 + m * 5} fill={BLAME} opacity={p < 1 ? 0.95 : 0} />
              );
            }),
          )}
        {phase === "back1" &&
          grads.w1.map((row, j) =>
            row.map((g, i) => {
              const p = clamp01(et / 0.85);
              const m = Math.abs(g) / g1;
              return m < 0.04 ? null : (
                <circle key={`g1${j}-${i}`} cx={X_HID + (X_IN - X_HID) * p} cy={Y_HID[j] + (Y_IN[i] - Y_HID[j]) * p} r={1.5 + m * 5} fill={BLAME} opacity={p < 1 ? 0.95 : 0} />
              );
            }),
          )}

        {/* Input pixels */}
        {Y_IN.map((y, i) => (
          <rect key={`in${i}`} x={X_IN - 10} y={y - 10} width={20} height={20} rx={4}
            className={pixels[i] ? "fill-zinc-900 stroke-zinc-900 dark:fill-zinc-100 dark:stroke-zinc-100" : "fill-white stroke-zinc-300 dark:fill-zinc-950 dark:stroke-zinc-700"}
            strokeWidth={1.5} />
        ))}

        {/* Hidden neurons */}
        {Y_HID.map((y, j) => {
          const blamed = phase === "back2" ? clamp01((et - 0.7) / 0.3) : phase === "back1" ? 1 - et : 0;
          return (
            <g key={`h${j}`}>
              <circle cx={X_HID} cy={y} r={15} className="fill-white dark:fill-zinc-950" />
              <circle cx={X_HID} cy={y} r={15} className="fill-zinc-900 dark:fill-zinc-100" fillOpacity={hidVals[j]} />
              <circle cx={X_HID} cy={y} r={15} fill="none" stroke={blamed > 0 ? BLAME : undefined} className={blamed > 0 ? "" : "stroke-zinc-400 dark:stroke-zinc-600"} strokeWidth={1.5 + blamed * 2} />
              {hidLevel > 0 && (
                <text x={X_HID} y={y + 3.5} textAnchor="middle" fontSize={10} className={fwd.h[j] > 0.55 ? "fill-white dark:fill-zinc-900" : "fill-zinc-600 dark:fill-zinc-300"}>
                  {fwd.h[j].toFixed(2)}
                </text>
              )}
            </g>
          );
        })}

        {/* Output neurons */}
        {Y_OUT.map((y, k) => {
          const isAnswer = k === label;
          const blamed = phase === "result" || phase === "back2" ? (phase === "back2" ? 1 - et : 1) : 0;
          const wrongness = Math.abs(fwd.p[k] - (isAnswer ? 1 : 0));
          return (
            <g key={`o${k}`}>
              <circle cx={X_OUT} cy={y} r={15} className="fill-white dark:fill-zinc-950" />
              <circle cx={X_OUT} cy={y} r={15} className="fill-zinc-900 dark:fill-zinc-100" fillOpacity={outVals[k]} />
              <circle cx={X_OUT} cy={y} r={15} fill="none" stroke={blamed > 0 && wrongness > 0.05 ? BLAME : undefined} className={blamed > 0 && wrongness > 0.05 ? "" : "stroke-zinc-400 dark:stroke-zinc-600"} strokeWidth={1.5 + blamed * wrongness * 3} />
              <text x={X_OUT + 24} y={y - 4} fontSize={13} className="fill-zinc-800 font-medium dark:fill-zinc-200">
                {net.LABELS[k]} {k === 0 ? "│" : "─"}
              </text>
              <rect x={X_OUT + 24} y={y + 4} width={70} height={6} rx={3} className="fill-zinc-100 dark:fill-zinc-800" />
              <rect x={X_OUT + 24} y={y + 4} width={70 * outVals[k]} height={6} rx={3} className="fill-zinc-900 dark:fill-zinc-100" />
              {showProbs && (
                <text x={X_OUT + 100} y={y + 11} fontSize={11} className="fill-zinc-500 tabular-nums">
                  {pct(fwd.p[k])}
                </text>
              )}
              {isAnswer && (
                <text x={X_OUT + 24} y={y + 26} fontSize={10} className="fill-emerald-600 dark:fill-emerald-400">
                  ✓ correct answer
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <figcaption className="mt-3 min-h-[3.75rem] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400" aria-live="polite">
        {caption[phase]}
      </figcaption>

      <div className="mt-4 flex flex-wrap items-start gap-5 border-t border-zinc-100 pt-4 dark:border-zinc-800/70">
        <div>
          <div className="mb-1.5 text-[11px] uppercase tracking-wider text-zinc-400">Draw</div>
          <Pixels pixels={pixels} size={26} onToggle={toggle} />
          <div className="mt-2 flex overflow-hidden rounded-md border border-zinc-200 text-xs dark:border-zinc-700">
            {net.LABELS.map((l, k) => (
              <button key={l} type="button" disabled={busy}
                onClick={() => { setLabel(k as 0 | 1); stopIfStale(); }}
                className={`px-2 py-1 transition-colors ${label === k ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 min-w-[220px]">
          <div className="mb-1.5 text-[11px] uppercase tracking-wider text-zinc-400">Training examples · ✓ = network gets it right</div>
          <div className="flex flex-wrap gap-2">
            {net.SAMPLES.map((s, i) => {
              const p = net.forward(shown, s.pixels).p;
              const ok = p[s.label] > p[1 - s.label];
              const selected = s.pixels.every((v, k) => v === pixels[k]) && s.label === label;
              return (
                <button key={s.name} type="button" onClick={() => choose(i)} disabled={busy} title={s.name}
                  className={`flex flex-col items-center gap-1 rounded-md border p-1.5 transition-colors ${selected ? "border-zinc-900 dark:border-zinc-100" : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"}`}>
                  <Pixels pixels={s.pixels} size={8} />
                  <span className={`text-[10px] ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"}`}>{ok ? "✓" : "✗"}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={primary} disabled={busy}
              className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-85 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900">
              {primaryLabel}
            </button>
            <button type="button" onClick={() => train(20)} disabled={busy}
              className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">
              Train ×20
            </button>
            <button type="button" onClick={reset} disabled={busy}
              className="rounded-md px-3 py-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900 disabled:opacity-50 dark:hover:text-zinc-100">
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 tabular-nums">
        <span>Gets <b className="text-zinc-800 dark:text-zinc-200">{correctCount}/6</b> right</span>
        <span>Training steps <b className="text-zinc-800 dark:text-zinc-200">{steps}</b></span>
        <span>Avg loss <b className="text-zinc-800 dark:text-zinc-200">{history[history.length - 1].toFixed(3)}</b></span>
        <Sparkline values={history} />
      </div>
    </figure>
  );
}
