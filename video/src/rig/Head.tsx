// The rigged head: every feature is its own layer, placed on a sphere and turned with Pose.turn (2.5D).
import React from "react";
import { clamp, foreshorten, projX, sphereZ, turnPath } from "./geom";
import type { Look, Pose, Viseme } from "./types";

const FACE_MODE = {
  kind: "sil" as const,
  c: (_x: number, y: number) => (y > 30 ? (y - 30) * 0.62 : 0),
  b: (x: number, y: number) => (y > 30 ? Math.abs(x) * 0.75 : Math.abs(x)),
};

const MOUTH_INSIDE = "#3E1A20";
const TONGUE = "#A9505A";
const TEETH = "#F6F2EA";

function Eye({ look, x, pose, side, uid }: { look: Look; x: number; pose: Pose; side: -1 | 1; uid: string }) {
  const t = pose.turn;
  const y = look.eyeY;
  const px = projX(x, y, t, { kind: "surf" });
  const fx = foreshorten(x, t);
  const s = look.eyeSize;
  const wide = 1 + Math.max(0, pose.expr.brow - 4) * 0.02;
  const open = clamp((1 - pose.blink) * (1 - 0.32 * pose.expr.squint) * wide, 0.03, 1.15);
  const gx = pose.gazeX * 4 + t * 2.5;
  const gy = pose.gazeY * 2.2;
  const almond = "M -16 0.5 C -10 -10 8 -11.5 16.5 -1.5 C 9 6.5 -9 7.5 -16 0.5 Z";
  const lid = `translate(0 -3) scale(1 ${open}) translate(0 3)`;
  const clip = `eye-${uid}-${side}`;
  const lash = look.lashes ? "#120E0D" : look.skinLine;
  return (
    <g transform={`translate(${px} ${y}) scale(${(fx * s * side).toFixed(3)} ${s})`}>
      <clipPath id={clip}>
        <path d={almond} transform={lid} />
      </clipPath>
      <path d={almond} fill="#F3EEE7" transform={lid} />
      <g clipPath={`url(#${clip})`}>
        <circle cx={gx * side} cy={gy - 0.5} r={7.4} fill={`url(#iris-${look.id})`} />
        <circle cx={gx * side} cy={gy - 0.5} r={7.4} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={1} />
        <circle cx={gx * side} cy={gy - 0.5} r={3.4} fill="#0B0807" />
        <circle cx={gx * side - 2.4 * side} cy={gy - 3.6} r={1.7} fill="#fff" opacity={0.9} />
        <path d="M -18 -12 L 18 -12 L 18 -3 C 8 -8 -8 -8 -18 -1 Z" fill="#5A3020" opacity={0.18} />
      </g>
      <g transform={`translate(0 ${(1 - open) * 6})`}>
        <path
          d={`M -17 0.5 C -10 ${-10 * open} 8 ${-11.5 * open} 17.5 ${-2 - 0.2 * open}`}
          fill="none"
          stroke={lash}
          strokeWidth={look.lashes ? 3.2 : 2.6}
          strokeLinecap="round"
        />
        {look.lashes && <path d={`M 15.5 ${-1.8} L 21 ${-5 * open - 1.2}`} stroke={lash} strokeWidth={2.4} strokeLinecap="round" />}
      </g>
      <path d="M -12 -11.5 C -4 -16 8 -16 14 -10.5" fill="none" stroke={look.skinLine} strokeWidth={1.3} strokeOpacity={0.4 * open + 0.1} strokeLinecap="round" />
      <path
        d={`M -11 ${5 - pose.expr.squint * 2.4} C -3 ${7.6 - pose.expr.squint * 3} 6 ${7 - pose.expr.squint * 3} 12.5 ${2.8 - pose.expr.squint * 2}`}
        fill="none"
        stroke={look.skinLine}
        strokeWidth={1.1}
        strokeOpacity={0.35}
        strokeLinecap="round"
      />
    </g>
  );
}

function Brow({ look, x, pose, side }: { look: Look; x: number; pose: Pose; side: -1 | 1 }) {
  const e = pose.expr;
  const y = look.eyeY - 25 - e.brow - (side < 0 ? e.browL : e.browR);
  const px = projX(x, y, pose.turn, { kind: "surf" });
  const fx = foreshorten(x, pose.turn);
  const w = look.browWeight;
  const d = `M -17 ${3 + 1.6 * w} C -8 ${-4.5 - w} 9 ${-6.5 - w} 21 ${-0.5} C 14 ${-2.4} 6 ${-0.8 + w * 0.4} -16 ${6.5 + 2.2 * w} Z`;
  return (
    <g transform={`translate(${px} ${y}) scale(${(fx * side).toFixed(3)} 1) rotate(${e.worry})`}>
      <path d={d} fill={look.brow} stroke={look.brow} strokeWidth={1} strokeLinejoin="round" opacity={0.95} />
    </g>
  );
}

function Ear({ look, side, turn }: { look: Look; side: -1 | 1; turn: number }) {
  const away = side * turn;
  if (away > 0.35) return null;
  const x = side * look.earX;
  const y = look.eyeY + 22;
  const px = projX(x, y, turn, { kind: "sil" }) - side * 3;
  const fx = clamp(1 - Math.max(0, away) * 1.6, 0.2, 1) * (1 + Math.max(0, -away) * 0.35);
  return (
    <g transform={`translate(${px} ${y}) scale(${(side * fx).toFixed(3)} 1)`}>
      <path d="M -4 -24 C 8 -30 17 -18 15 -4 C 14 10 8 22 -2 24 C -6 24 -8 18 -8 12 Z" fill={look.skin} stroke={look.skinLine} strokeWidth={1.6} />
      <path d="M 0 -15 C 8 -18 11 -8 9 0 C 7 8 3 12 0 12" fill="none" stroke={look.skinShade} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

const SHAPES: Record<string, { w: number; top: number; bot: number; teethTop: number; teethBot: number; tongue: boolean; round?: boolean }> = {
  D: { w: 15, top: -2.5, bot: 6.5, teethTop: 3, teethBot: 1.5, tongue: false },
  L: { w: 15, top: -3, bot: 9, teethTop: 3, teethBot: 0, tongue: true },
  A: { w: 16, top: -4, bot: 15, teethTop: 3.5, teethBot: 0, tongue: true },
  E: { w: 19, top: -3, bot: 7, teethTop: 4, teethBot: 2.5, tongue: false },
  O: { w: 11, top: -6, bot: 11, teethTop: 1.5, teethBot: 0, tongue: true, round: true },
  U: { w: 8, top: -4, bot: 6, teethTop: 0, teethBot: 0, tongue: false, round: true },
  F: { w: 16, top: -2.5, bot: 3.5, teethTop: 4.5, teethBot: 0, tongue: false },
};

function Mouth({ look, pose, uid }: { look: Look; pose: Pose; uid: string }) {
  const t = pose.turn;
  const y = look.mouthY;
  const z = sphereZ(0, y) * 0.9;
  const px = projX(0, y, t, { kind: "surf", z: () => z }) + pose.expr.skew * 3;
  const fx = (1 - Math.abs(t) * 0.22) * look.mouthW;
  const sm = pose.expr.smile;
  const o = clamp(pose.open, 0.25, 1.3);
  const v: Viseme = pose.mouth;
  const corner = -sm * 4.5;
  const sk = pose.expr.skew * 2.5;
  let inner: React.ReactNode;
  if (v === "rest" || v === "M") {
    const mid = sm * 3 + (v === "M" ? 0.6 : 0);
    const press = v === "M" ? 0.6 : 1;
    inner = (
      <>
        {/* upper lip */}
        <path
          d={`M -19 ${corner - sk} C -11 ${-5 * press + mid * 0.2} -4 ${-5.5 * press} 0 ${-3.8 * press} C 4 ${-5.5 * press} 11 ${-5 * press + mid * 0.2} 19 ${corner + sk} Q 0 ${mid + 1} -19 ${corner - sk} Z`}
          fill={look.lip}
        />
        {/* lower lip */}
        <path d={`M -17 ${corner - sk + 0.6} Q 0 ${mid + 1} 17 ${corner + sk + 0.6} C 11 ${8 * press + sm} -11 ${8 * press + sm} -17 ${corner - sk + 0.6} Z`} fill={look.lip} opacity={0.9} />
        <path d={`M -19 ${corner - sk} Q 0 ${mid + 1.2} 19 ${corner + sk}`} fill="none" stroke={look.lipDark} strokeWidth={v === "M" ? 2.4 : 1.7} strokeLinecap="round" />
        <path d={`M -6 ${4.6 * press + sm} Q 0 ${6 * press + sm} 6 ${4.6 * press + sm}`} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={1.5} strokeLinecap="round" />
        {sm > 0.45 && <path d="M -24 -5 Q -21 -2 -22 2 M 24 -5 Q 21 -2 22 2" fill="none" stroke={look.skinLine} strokeWidth={1.3} opacity={0.4 * sm} strokeLinecap="round" />}
      </>
    );
  } else {
    const s = SHAPES[v];
    const bot = s.top + (s.bot - s.top) * o;
    const w = s.w * (1 + sm * 0.12);
    const cy = corner * 0.6;
    const d = s.round
      ? `M ${-w} ${(s.top + bot) / 2} C ${-w} ${s.top - 2} ${w} ${s.top - 2} ${w} ${(s.top + bot) / 2} C ${w} ${bot + 3} ${-w} ${bot + 3} ${-w} ${(s.top + bot) / 2} Z`
      : `M ${-w} ${cy} C ${-w * 0.5} ${s.top - 2} ${w * 0.5} ${s.top - 2} ${w} ${cy} C ${w * 0.6} ${bot + 2} ${-w * 0.6} ${bot + 2} ${-w} ${cy} Z`;
    const clip = `mouth-${uid}`;
    inner = (
      <>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
        <path d={d} fill={MOUTH_INSIDE} />
        <g clipPath={`url(#${clip})`}>
          {s.tongue && <ellipse cx={0} cy={bot + 2} rx={w * 0.7} ry={6} fill={TONGUE} />}
          {s.teethTop > 0 && <rect x={-w} y={s.top - 4} width={w * 2} height={s.teethTop + 4} fill={TEETH} />}
          {s.teethBot > 0 && <rect x={-w} y={bot - s.teethBot} width={w * 2} height={s.teethBot + 4} fill={TEETH} opacity={0.85} />}
        </g>
        {/* lips around the opening: thicker below */}
        <path d={d} fill="none" stroke={look.lip} strokeWidth={s.round ? 4.6 : 3.4} strokeLinejoin="round" />
        <path d={`M ${-w * 0.55} ${bot + 3.6} Q 0 ${bot + 6} ${w * 0.55} ${bot + 3.6}`} fill="none" stroke={look.lip} strokeWidth={3} strokeLinecap="round" />
        <path d={d} fill="none" stroke={look.lipDark} strokeWidth={0.9} strokeOpacity={0.7} />
      </>
    );
  }
  // the jaw drops a little with open shapes
  return <g transform={`translate(${px} ${y}) scale(${fx} 1)`}>{inner}</g>;
}

function Nose({ look, turn }: { look: Look; turn: number }) {
  const side = turn >= 0 ? 1 : -1;
  const y0 = look.noseY;
  const zf = (x: number, y: number) => sphereZ(x, y) + (y > y0 - 40 ? clamp((y - (y0 - 45)) / 45) * 20 : 0);
  const mode = { kind: "surf" as const, z: zf };
  const a = Math.abs(turn);
  const ridge = turnPath(
    `M ${side * 6} ${y0 - 26} C ${side * 7} ${y0 - 16} ${side * 10} ${y0 - 8} ${side * 9} ${y0 - 1} C ${side * 8} ${y0 + 5} ${side * 2} ${y0 + 8} ${-side * 5} ${y0 + 7}`,
    turn,
    mode,
  );
  const shade = turnPath(`M ${-side * 8} ${y0 - 34} C ${-side * 10} ${y0 - 18} ${-side * 12} ${y0 - 6} ${-side * 11} ${y0 + 2}`, turn, mode);
  const nl = projX(-9, y0 + 4, turn, mode);
  const nr = projX(9, y0 + 4, turn, mode);
  const tip = projX(0, y0 + 1, turn, mode);
  return (
    <g>
      <ellipse cx={tip - turn * 4} cy={y0 + 10} rx={11 - a * 4} ry={3} fill={look.skinShade} opacity={0.6} />
      <path d={shade} fill="none" stroke={look.skinShade} strokeWidth={5} strokeLinecap="round" opacity={0.3} filter="url(#soft3)" />
      <path d={ridge} fill="none" stroke={look.skinLine} strokeWidth={1.8} strokeLinecap="round" opacity={0.12 + a * 0.5} />
      <ellipse cx={tip + turn * 2} cy={y0 - 4} rx={4} ry={6} fill="#fff" opacity={0.12} />
      <path
        d={`M ${nl} ${y0 + 3} C ${nl + 2} ${y0 + 8} ${tip - 4} ${y0 + 9} ${tip} ${y0 + 7} C ${tip + 4} ${y0 + 9} ${nr - 2} ${y0 + 8} ${nr} ${y0 + 3}`}
        fill="none"
        stroke={look.skinLine}
        strokeWidth={1.9}
        strokeLinecap="round"
        opacity={0.75}
      />
    </g>
  );
}

export function Head({ look, pose, uid }: { look: Look; pose: Pose; uid: string }) {
  const t = pose.turn;
  const P = (x: number, y: number) => projX(x, y, t, { kind: "surf" });
  const face = turnPath(look.face, t, FACE_MODE);
  const clip = `face-${uid}`;
  const lightX = 50 + t * 30;
  // the jaw follows the mouth: open visemes lengthen the chin a little
  return (
    <g>
      <defs>
        <radialGradient id={`skin-${uid}`} cx={0.62 + t * 0.08} cy={0.38} r={0.75}>
          <stop offset="0%" stopColor={look.skinLight} />
          <stop offset="55%" stopColor={look.skin} />
          <stop offset="100%" stopColor={look.skinShade} />
        </radialGradient>
        <radialGradient id={`iris-${look.id}`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0%" stopColor={look.iris} stopOpacity={0.6} />
          <stop offset="70%" stopColor={look.iris} />
          <stop offset="100%" stopColor="#1A0F0A" />
        </radialGradient>
        <filter id="soft6" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="soft3" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`toShadow-${uid}`}>
          <feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 1 0" />
        </filter>
      </defs>
      <Ear look={look} side={-1} turn={t} />
      <Ear look={look} side={1} turn={t} />
      {look.ears?.(t)}
      <clipPath id={clip}>
        <path d={face} />
      </clipPath>
      <path d={face} fill={`url(#skin-${uid})`} />
      <g clipPath={`url(#${clip})`}>
        <g filter="url(#soft6)">
          <ellipse cx={-150 + lightX * 0.3} cy={10} rx={80} ry={190} fill={look.skinShade} opacity={0.5} />
          <ellipse cx={0} cy={140} rx={100} ry={34} fill={look.skinShade} opacity={0.6} />
          {([-1, 1] as const).map((sd) => {
            const f = sd * t > 0 ? foreshorten(sd * 50, t) : 1;
            return (
              <g key={sd}>
                <ellipse cx={P(sd * (look.earX - 6), -40)} cy={-40} rx={12 * f} ry={38} fill={look.skinShade} opacity={0.5} />
                <ellipse cx={P(sd * 54, 48)} cy={48} rx={18 * f} ry={9} fill={look.skinShade} opacity={sd < 0 ? 0.35 : 0.18} transform={`rotate(${sd * 18} ${P(sd * 52, 46)} 46)`} />
                <ellipse cx={P(sd * look.eyeSpacing, look.eyeY + 1)} cy={look.eyeY + 1} rx={23 * f} ry={13} fill={look.skinShade} opacity={0.32} />
                <ellipse cx={P(sd * 40, 22)} cy={22} rx={14 * f} ry={8} fill="#fff" opacity={0.1} />
                <ellipse cx={P(sd * 44, 36)} cy={36} rx={15 * f} ry={9} fill={look.blush} opacity={0.18} />
              </g>
            );
          })}
          <ellipse cx={P(-8 * (t >= 0 ? 1 : -1), look.noseY - 14)} cy={look.noseY - 14} rx={5} ry={20} fill={look.skinShade} opacity={0.35} />
          <ellipse cx={P(0, look.mouthY + 15)} cy={look.mouthY + 15} rx={12} ry={4} fill={look.skinShade} opacity={0.5} />
          <ellipse cx={P(0, -70)} cy={-70} rx={34} ry={22} fill="#fff" opacity={0.1} />
          <ellipse cx={P(0, look.noseY - 20)} cy={look.noseY - 20} rx={4} ry={16} fill="#fff" opacity={0.12} />
        </g>
        <g transform="translate(4 9)" filter={`url(#toShadow-${uid})`} opacity={0.25}>
          {look.hairFront(t)}
        </g>
      </g>
      <path d={face} fill="none" stroke={look.skinLine} strokeWidth={2} strokeLinejoin="round" opacity={0.8} />
      {look.faceExtras?.(t)}
      <Nose look={look} turn={t} />
      <Brow look={look} x={-look.eyeSpacing} pose={pose} side={-1} />
      <Brow look={look} x={look.eyeSpacing} pose={pose} side={1} />
      <Eye look={look} x={-look.eyeSpacing} pose={pose} side={-1} uid={uid} />
      <Eye look={look} x={look.eyeSpacing} pose={pose} side={1} uid={uid} />
      <Mouth look={look} pose={pose} uid={uid} />
      {look.hairFront(t)}
      {look.faceOver?.(t)}
    </g>
  );
}
