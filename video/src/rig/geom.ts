// Tiny 2.5D helper for the drawn hosts. Every head path is authored once, in the front view, and turned with a yaw
// angle: surface points (eyes, hairline, nose) rotate on a sphere; silhouette points keep the widest edge of their
// cross-section, so the back of the head stays round while the face slides toward the turn.

export const YAW = 0.55; // radians at turn = 1 (about 32 degrees, a three-quarter view)

export type Mode =
  | { kind: "sil"; c?: (x: number, y: number) => number; b?: (x: number, y: number) => number }
  | { kind: "surf"; z?: (x: number, y: number) => number };

export const HEAD_R = 105;
export const sphereZ = (x: number, y: number) => Math.sqrt(Math.max(0, HEAD_R * HEAD_R - x * x - (y * 0.8) ** 2));

export function projX(x: number, y: number, turn: number, mode: Mode): number {
  const th = turn * YAW;
  const cs = Math.cos(th);
  const sn = Math.sin(th);
  if (mode.kind === "surf") {
    const z = (mode.z ?? sphereZ)(x, y);
    return x * cs + z * sn;
  }
  const b = mode.b ? mode.b(x, y) : Math.abs(x);
  const c = mode.c ? mode.c(x, y) : 0;
  const s = x === 0 ? 0 : Math.sign(x);
  return s * Math.sqrt(x * x * cs * cs + b * b * sn * sn) + c * sn;
}

/** Turn an SVG path (M/L/C/Q/Z, absolute, numbers only) authored in the front view. */
export function turnPath(d: string, turn: number, mode: Mode, dx = 0, dy = 0): string {
  const tok = d.trim().split(/[\s,]+/);
  const out: string[] = [];
  let i = 0;
  while (i < tok.length) {
    const t = tok[i];
    if (/^[MLCQZ]$/i.test(t)) {
      out.push(t);
      i++;
      continue;
    }
    const x = parseFloat(t);
    const y = parseFloat(tok[i + 1]);
    out.push(`${(projX(x, y, turn, mode) + dx).toFixed(2)} ${(y + dy).toFixed(2)}`);
    i += 2;
  }
  return out.join(" ");
}

/** Width factor of a small surface feature at front-view x (eyes, ears) after the turn. */
export function foreshorten(x: number, turn: number, r = 92): number {
  const phi = Math.asin(Math.max(-0.95, Math.min(0.95, x / r)));
  return Math.max(0.15, Math.cos(phi + turn * YAW) / Math.cos(phi));
}

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
