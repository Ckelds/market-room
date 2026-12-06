// The behaviour engine: turns the script's tags and the measured word/viseme times into a Pose for each host at any
// moment. Deterministic (seeded), so the same script always renders the same video. Transitions are smoothed with a
// centred window (we render offline, so the engine may look a little ahead).
import { EXPR, type Expr, type HandShape, type Pose, REST_L, REST_R, type Viseme } from "../rig/types";

export type Word = { text: string; start: number; end: number; vis: [Viseme, number, number][] };
export type Line = {
  speaker: "nolan" | "maya";
  text: string;
  act: string;
  look: "audience" | "host";
  react: string;
  shot: string;
  start: number;
  end: number;
  words: Word[];
};
export type HostId = "nolan" | "maya";

const SIDE: Record<HostId, 1 | -1> = { nolan: 1, maya: -1 }; // +1 = the other host is to screen right

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const lineAt = (lines: Line[], t: number) => lines.find((l) => t >= l.start - 0.02 && t <= l.end + 0.02);

/** Average of f over a centred window: turns step targets into eased transitions. */
function smooth(f: (t: number) => number, t: number, win = 0.45, n = 9): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += f(t - win / 2 + (win * i) / (n - 1));
  return s / n;
}

function pulse(t: number, at: number, dur: number): number {
  const k = (t - at) / dur;
  return k < 0 || k > 1 ? 0 : Math.sin(Math.PI * k);
}

const STRESS = (w: string) => w.replace(/[^A-Za-z0-9]/g, "").length >= 6 || /\d/.test(w);

// ------------------------------------------------------------------ targets per moment (step functions)

type Target = {
  expr: Expr;
  turn: number;
  gazeX: number;
  gazeY: number;
  tilt: number;
  lean: number;
  shrug: number;
  wristL: [number, number];
  wristR: [number, number];
  handL: HandShape;
  handR: HandShape;
};

const OPEN_OUT = (side: 1 | -1, k = 1): { L: [number, number]; R: [number, number] } => ({
  L: [300 - 105 * k, 575 - 20 * k],
  R: [300 + 105 * k, 575 - 20 * k],
});

function target(lines: Line[], host: HostId, t: number): Target {
  const side = SIDE[host];
  const line = lineAt(lines, t);
  const base: Target = {
    expr: EXPR.neutral,
    turn: side * 0.5,
    gazeX: side * 0.2,
    gazeY: 0,
    tilt: 0,
    lean: 0,
    shrug: 0,
    wristL: REST_L,
    wristR: REST_R,
    handL: "clasp",
    handR: "clasp",
  };
  if (host === "maya") {
    base.wristL = [266, 640];
    base.wristR = [334, 640];
    base.handL = base.handR = "steeple";
  }
  if (!line) return base;
  const p = (t - line.start) / Math.max(0.5, line.end - line.start);
  if (line.speaker === host) {
    const toHost = line.look === "host";
    const tgt: Target = { ...base, expr: EXPR[line.act] ?? EXPR.neutral, turn: toHost ? side * 0.5 : side * 0.12, gazeX: toHost ? side * 0.45 : 0 };
    const towardHand = side > 0 ? "R" : "L"; // the hand nearer the other host
    const set = (which: "L" | "R", pos: [number, number], shape: HandShape) => {
      if (which === "L") {
        tgt.wristL = pos;
        tgt.handL = shape;
      } else {
        tgt.wristR = pos;
        tgt.handR = shape;
      }
    };
    // hands leave the clasp: give the other hand a resting place on the desk
    const relax = () => {
      if (tgt.handL === "clasp" || tgt.handL === "steeple") set("L", [236, 704], "rest");
      if (tgt.handR === "clasp" || tgt.handR === "steeple") set("R", [364, 704], "rest");
    };
    switch (line.act) {
      case "explain":
      case "enthusiastic": {
        if (p > 0.06 && p < 0.94) {
          const o = OPEN_OUT(side, line.act === "enthusiastic" ? 1.15 : 1);
          set("L", o.L, "open");
          set("R", o.R, "open");
        }
        tgt.lean = 6;
        break;
      }
      case "question":
        if (p > 0.45) {
          set(towardHand, towardHand === "R" ? [410, 575] : [190, 575], "open");
          relax();
          tgt.tilt = side * 4;
          tgt.shrug = 0.25;
        }
        break;
      case "skeptical":
        set(towardHand, towardHand === "R" ? [380, 600] : [220, 600], "point");
        relax();
        tgt.tilt = -side * 3;
        break;
      case "concern":
        if (p > 0.1 && p < 0.9) {
          set(towardHand, towardHand === "R" ? [395, 590] : [205, 590], "open");
          relax();
        }
        tgt.shrug = p < 0.35 ? 0.35 : 0;
        break;
      case "warm":
        if (p > 0.25 && p < 0.8) {
          set(towardHand, towardHand === "R" ? [390, 600] : [210, 600], "open");
          relax();
        }
        break;
      default:
        break;
    }
    return tgt;
  }
  // listening
  const react = line.react;
  const expr = react === "agree" || react === "nod" ? EXPR.agree : react === "smile" ? EXPR.warm : react === "skeptical" ? EXPR.skeptical : EXPR.listen;
  return { ...base, expr, turn: side * 0.6, gazeX: side * 0.55, tilt: side * 2.5 };
}

const num = (fn: (x: Target) => number) => (lines: Line[], host: HostId) => (t: number) => fn(target(lines, host, t));

// ------------------------------------------------------------------ the pose at time t

export function poseAt(lines: Line[], env: number[], host: HostId, t: number, fps: number): Pose {
  const side = SIDE[host];
  const seed = host === "nolan" ? 1 : 2;
  const s = (fn: (x: Target) => number, win = 0.45) => smooth(num(fn)(lines, host), t, win);
  const tg = target(lines, host, t);
  const line = lineAt(lines, t);
  const speaking = !!line && line.speaker === host;

  // expression: blend each parameter
  const ex = (k: keyof Expr) => s((x) => x.expr[k], 0.5);
  const expr: Expr = { brow: ex("brow"), browL: ex("browL"), browR: ex("browR"), worry: ex("worry"), smile: ex("smile"), squint: ex("squint"), skew: ex("skew") };

  // nods: speaker on stressed words; listener at set moments when agreeing
  let nod = 0;
  let shake = 0;
  for (const ln of lines) {
    if (t < ln.start - 1 || t > ln.end + 1.5) continue;
    if (ln.speaker === host) {
      for (const w of ln.words) if (STRESS(w.text)) nod += 3.2 * pulse(t, w.start - 0.05, 0.32);
    } else if (ln.react === "agree" || ln.react === "nod") {
      const d = ln.end - ln.start;
      for (const k of [0.32, 0.7]) nod += 7 * Math.max(0, Math.sin(((t - (ln.start + d * k)) / 0.45) * Math.PI * 2)) * pulse(t, ln.start + d * k, 0.9);
    } else if (ln.react === "skeptical") {
      shake += 0.06 * Math.sin((t - ln.start) * 9) * pulse(t, ln.start + (ln.end - ln.start) * 0.6, 0.8);
    }
  }
  // the listener smiles/nods once at the end of a line that greets them
  const idle = Math.sin(t * 0.7 + seed) * 0.8 + Math.sin(t * 1.9 + seed * 3) * 0.4;

  // blinks: seeded intervals 2.2-5.2 s, plus one as the host starts a line
  let blink = 0;
  let bt = hash(seed) * 2;
  for (let i = 0; bt < t + 1; i++) {
    blink = Math.max(blink, pulse(t, bt, 0.16));
    bt += 2.2 + hash(seed * 31 + i) * 3;
  }
  for (const ln of lines) if (ln.speaker === host) blink = Math.max(blink, pulse(t, ln.start - 0.25, 0.16));

  // eyes: small saccades on top of the target gaze
  const sacI = Math.floor((t + hash(seed) * 3) / 1.1);
  const sacX = (hash(sacI * 7 + seed) - 0.5) * 0.25;
  const sacY = (hash(sacI * 13 + seed) - 0.5) * 0.2;

  // mouth: viseme under the playhead, openness from this host's own audio
  let mouth: Viseme = "rest";
  if (speaking && line) {
    for (const w of line.words) {
      if (t < w.start || t > w.end) continue;
      for (const [v, a, b] of w.vis) if (t >= a && t < b) mouth = v;
    }
  }
  const f = Math.round(t * fps);
  const e = Math.max(env[f] ?? 0, env[f + 1] ?? 0);
  const open = 0.55 + e * 0.7;

  // breathing, with an inhale before each own line
  let breathe = 0.5 + 0.5 * Math.sin((t / 3.8) * Math.PI * 2 + seed);
  for (const ln of lines) if (ln.speaker === host) breathe += 0.8 * pulse(t, ln.start - 0.55, 0.6);

  // hand beats on stressed words while gesturing
  let beat = 0;
  if (speaking && line && (tg.handL === "open" || tg.handR === "open")) for (const w of line.words) if (STRESS(w.text)) beat += 9 * pulse(t, w.start - 0.04, 0.3);
  const wl: [number, number] = [s((x) => x.wristL[0], 0.55), s((x) => x.wristL[1], 0.55) - (tg.handL === "open" ? beat : 0)];
  const wr: [number, number] = [s((x) => x.wristR[0], 0.55), s((x) => x.wristR[1], 0.55) - (tg.handR === "open" ? beat : 0)];
  // a hand shape changes when the wrist is close to where it is going
  const shapeAt = (k: "handL" | "handR") => {
    const now = target(lines, host, t)[k];
    const before = target(lines, host, t - 0.28)[k];
    const after = target(lines, host, t + 0.28)[k];
    if (now !== before) return before === "clasp" || before === "steeple" ? now : before;
    if (now !== after && (after === "clasp" || after === "steeple")) return now;
    return now;
  };
  let handL = shapeAt("handL");
  let handR = shapeAt("handR");
  // clasp only makes sense with both wrists home
  if ((handL === "clasp") !== (handR === "clasp")) {
    if (handL === "clasp") handL = "rest";
    if (handR === "clasp") handR = "rest";
  }
  const nearRest = Math.hypot(wl[0] - REST_L[0], wl[1] - REST_L[1]) < 10 && Math.hypot(wr[0] - REST_R[0], wr[1] - REST_R[1]) < 10;
  if (handL === "clasp" && !nearRest) handL = handR = "rest";

  return {
    turn: s((x) => x.turn) + shake + Math.sin(t * 0.37 + seed) * 0.03,
    tilt: s((x) => x.tilt, 0.6) + idle * 0.8,
    nod: nod + Math.sin(t * 0.9 + seed) * 0.8,
    bodyTurn: side * 0.35,
    lean: s((x) => x.lean, 0.8),
    shrug: s((x) => x.shrug, 0.5),
    blink,
    gazeX: s((x) => x.gazeX, 0.3) + sacX,
    gazeY: s((x) => x.gazeY, 0.3) + sacY,
    mouth,
    open,
    expr,
    breathe: breathe * 0.7,
    wristL: wl,
    wristR: wr,
    handL,
    handR,
  };
}
