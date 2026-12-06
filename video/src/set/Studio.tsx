// The Market Room studio in layers, after the owner's reference images: navy walls, a teal light column, bookshelves
// with brass globes and plants, amber Edison lamps, black leather chairs, a dark wooden desk, boom-arm microphones,
// black mugs and a closed laptop. World: 1920 x 1080.
import React from "react";
import { C } from "../theme";

function rng(seed: number) {
  let r = seed;
  return () => {
    r = (r * 9301 + 49297) % 233280;
    return r / 233280;
  };
}

const SPINES = ["#1E5C6B", "#7A2E2A", "#C9A15E", "#E9E2D0", "#2B3E63", "#8C6A3C", "#3C6E58", "#B5543B", "#D8D2C4", "#24324D"];

function Books({ x, y, w, seed }: { x: number; y: number; w: number; seed: number }) {
  const r = rng(seed);
  const out = [];
  let cx = x;
  let i = 0;
  while (cx < x + w - 14) {
    const bw = 10 + r() * 14;
    const bh = 54 + r() * 34;
    const lean = r() < 0.08 ? 8 : 0;
    const col = SPINES[Math.floor(r() * SPINES.length)];
    out.push(
      <g key={i++} transform={lean ? `rotate(${lean} ${cx + bw} ${y})` : undefined}>
        <rect x={cx} y={y - bh} width={bw} height={bh} fill={col} />
        <rect x={cx} y={y - bh} width={bw} height={bh} fill="#000" opacity={0.35} />
        <rect x={cx + 2} y={y - bh + 8} width={bw - 4} height={3} fill="#E7AE55" opacity={0.35} />
      </g>,
    );
    cx += bw + 1.5;
    if (r() < 0.12) cx += 30 + r() * 40;
  }
  return <g>{out}</g>;
}

function Globe({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -14 0 L 14 0 L 8 -8 L -8 -8 Z" fill="#8C6A2E" />
      <line x1={0} y1={-8} x2={0} y2={-20} stroke="#8C6A2E" strokeWidth={4} />
      <circle cx={0} cy={-50} r={32} fill="url(#brass)" />
      <path d="M -30 -42 C -10 -36 12 -38 30 -46 M -24 -66 C -6 -60 10 -62 26 -70" stroke="#5E4518" strokeWidth={2} fill="none" opacity={0.6} />
      <path d="M -6 -84 A 34 34 0 0 1 32 -46" stroke="#B08A3E" strokeWidth={3} fill="none" />
    </g>
  );
}

function Plant({ x, y, s = 1, seed = 1, trail = 140 }: { x: number; y: number; s?: number; seed?: number; trail?: number }) {
  const r = rng(seed);
  const leaves = [];
  for (let i = 0; i < 26; i++) {
    const vine = i % 3;
    const k = r();
    const lx = (vine - 1) * 34 + (r() - 0.5) * 30;
    const ly = -30 + k * trail * (vine === 1 ? 0.5 : 1);
    leaves.push(<ellipse key={i} cx={lx} cy={ly} rx={11} ry={7} transform={`rotate(${r() * 120 - 60} ${lx} ${ly})`} fill={r() < 0.5 ? "#3F7A3A" : "#5B9447"} opacity={0.92} />);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -26 -40 L 26 -40 L 20 0 L -20 0 Z" fill="#D9D4C8" />
      <path d="M -26 -40 L 26 -40 L 20 0 L -20 0 Z" fill="#000" opacity={0.25} />
      <g transform="translate(0 -30)">{leaves}</g>
      <g transform="translate(0 -40)">
        {Array.from({ length: 9 }).map((_, i) => {
          const a = -Math.PI / 2 + (i - 4) * 0.32;
          return <ellipse key={i} cx={Math.cos(a) * 26} cy={Math.sin(a) * 22} rx={13} ry={8} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 26} ${Math.sin(a) * 22})`} fill="#4E8A40" />;
        })}
      </g>
    </g>
  );
}

function Lamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  // an Edison bulb in a glass cylinder on a dark base
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-60} rx={110} ry={110} fill={C.amber} opacity={0.18} filter="url(#blur24)" />
      <rect x={-34} y={-8} width={68} height={10} rx={2} fill="#141414" />
      <rect x={-30} y={-118} width={60} height={110} rx={8} fill="#E7AE55" opacity={0.18} stroke="#C9974A" strokeOpacity={0.5} strokeWidth={2} />
      <rect x={-34} y={-124} width={68} height={8} rx={2} fill="#141414" />
      <path d="M -4 -16 L -4 -40 M 4 -16 L 4 -40" stroke="#5A4020" strokeWidth={3} />
      <ellipse cx={0} cy={-64} rx={16} ry={26} fill="#FFD58A" opacity={0.95} />
      <path d="M -6 -80 C -2 -60 2 -60 6 -80 M -6 -70 C -2 -50 2 -50 6 -70" stroke="#FFF3D6" strokeWidth={2} fill="none" />
      <ellipse cx={0} cy={-64} rx={30} ry={42} fill="#FFC870" opacity={0.35} filter="url(#blur6)" />
    </g>
  );
}

function Shelf({ x, y, w, h, seed, items }: { x: number; y: number; w: number; h: number; seed: number; items: (row: number) => React.ReactNode }) {
  const rows = [0.2, 0.47, 0.74, 1];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#0A0F18" opacity={0.65} />
      <rect x={x} y={y} width={8} height={h} fill="#111" />
      <rect x={x + w - 8} y={y} width={8} height={h} fill="#111" />
      {rows.map((k, i) => (
        <g key={i}>
          <Books x={x + 14} y={y + h * k - 6} w={w - 28} seed={seed + i * 13} />
          {items(i)}
          <rect x={x} y={y + h * k - 6} width={w} height={11} fill="#4A3424" />
          <rect x={x} y={y + h * k - 6} width={w} height={3} fill="#7A5A3E" />
        </g>
      ))}
    </g>
  );
}

export function SetDefs() {
  return (
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0B1322" />
        <stop offset="100%" stopColor="#122038" />
      </linearGradient>
      <linearGradient id="tealCol" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#0E4E55" />
        <stop offset="45%" stopColor="#1A9C93" />
        <stop offset="60%" stopColor="#28C2B4" />
        <stop offset="100%" stopColor="#0E4E55" />
      </linearGradient>
      <radialGradient id="brass" cx="0.35" cy="0.35" r="0.7">
        <stop offset="0%" stopColor="#F2D28A" />
        <stop offset="60%" stopColor="#B88B3A" />
        <stop offset="100%" stopColor="#5E4518" />
      </radialGradient>
      <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3A2519" />
        <stop offset="100%" stopColor="#24160F" />
      </linearGradient>
      <linearGradient id="deskFront" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1E130D" />
        <stop offset="100%" stopColor="#0E0907" />
      </linearGradient>
      <linearGradient id="chair" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#0D0E11" />
        <stop offset="50%" stopColor="#24262C" />
        <stop offset="100%" stopColor="#101114" />
      </linearGradient>
      <radialGradient id="vignette" cx="50%" cy="48%" r="72%">
        <stop offset="62%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.5} />
      </radialGradient>
      <filter id="blur6" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <filter id="blur24" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="24" />
      </filter>
      <filter id="blur2">
        <feGaussianBlur stdDeviation="2" />
      </filter>
    </defs>
  );
}

/** Walls, teal column, shelves and lamps. Slightly soft, as if out of focus behind the hosts. */
export function BackLayer({ blur = true }: { blur?: boolean }) {
  return (
    <g filter={blur ? "url(#blur2)" : undefined}>
      <rect x={-400} y={-300} width={2720} height={1680} fill="url(#wall)" />
      {/* panelled wall */}
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={i} x={-400 + i * 120} y={-300} width={2} height={1680} fill="#000" opacity={0.25} />
      ))}
      <Shelf
        x={-60}
        y={40}
        w={520}
        h={660}
        seed={3}
        items={(row) =>
          row === 0 ? <Plant x={110} y={40 + 660 * 0.2 - 6} s={1.2} seed={4} trail={260} /> : row === 1 ? <Globe x={360} y={40 + 660 * 0.47 - 6} s={0.9} /> : row === 2 ? <Lamp x={300} y={40 + 660 * 0.74 - 6} s={0.9} /> : null
        }
      />
      <rect x={880} y={-300} width={190} height={1400} fill="url(#tealCol)" />
      <rect x={880} y={-300} width={190} height={1400} fill="#28C2B4" opacity={0.15} filter="url(#blur24)" />
      <Shelf
        x={1460}
        y={20}
        w={560}
        h={680}
        seed={11}
        items={(row) =>
          row === 0 ? <Plant x={1640} y={20 + 680 * 0.2 - 6} s={1.15} seed={9} trail={220} /> : row === 1 ? <Lamp x={1820} y={20 + 680 * 0.47 - 6} s={0.95} /> : row === 2 ? <Globe x={1560} y={20 + 680 * 0.74 - 6} s={0.8} /> : null
        }
      />
      <Lamp x={720} y={560} s={1.05} />
      <Lamp x={1330} y={300} s={0.75} />
    </g>
  );
}

export function Chair({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 70 330 C 70 290 90 270 130 268 L 470 268 C 510 270 530 290 530 330 L 540 790 L 60 790 Z" fill="url(#chair)" />
      <path d="M 120 290 L 120 780 M 480 290 L 480 780" stroke="#000" strokeWidth={4} opacity={0.4} />
      <path d="M 100 300 C 200 286 400 286 500 300" stroke="#fff" strokeWidth={3} opacity={0.08} fill="none" />
    </g>
  );
}

export function Desk({ y }: { y: number }) {
  const grain = [];
  for (let i = 0; i < 14; i++) {
    const yy = y + 8 + i * 5.5;
    grain.push(<path key={i} d={`M -100 ${yy} C 400 ${yy - 4 + (i % 3) * 3} 1400 ${yy + 5 - (i % 2) * 4} 2020 ${yy}`} stroke="#000" strokeWidth={1.2} opacity={0.22} fill="none" />);
  }
  return (
    <g>
      <path d={`M -100 ${y} L 2020 ${y} L 2020 ${y + 90} L -100 ${y + 90} Z`} fill="url(#deskTop)" />
      {grain}
      <ellipse cx={960} cy={y + 30} rx={700} ry={26} fill="#E7AE55" opacity={0.06} />
      <path d={`M -100 ${y + 90} L 2020 ${y + 90} L 2020 ${y + 400} L -100 ${y + 400} Z`} fill="url(#deskFront)" />
      <rect x={-100} y={y + 88} width={2120} height={4} fill="#5A3B26" />
    </g>
  );
}

export function Mug({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={46} ry={9} fill="#6B4A2C" />
      <ellipse cx={0} cy={0} rx={44} ry={8} fill="#8A6440" />
      <path d="M -36 -96 L -36 -4 C -36 4 36 4 36 -4 L 36 -96 Z" fill="#17181B" />
      <path d="M 35 -78 C 62 -78 62 -30 35 -30" fill="none" stroke="#17181B" strokeWidth={10} />
      <ellipse cx={0} cy={-96} rx={36} ry={7} fill="#2A2B30" />
      <rect x={-26} y={-88} width={9} height={78} rx={4} fill="#fff" opacity={0.08} />
    </g>
  );
}

export function Laptop({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -170 0 L 170 0 L 150 -26 L -150 -26 Z" fill="#8E949C" />
      <path d="M -170 0 L 170 0 L 170 6 L -170 6 Z" fill="#5F656D" />
      <path d="M -120 -20 L 120 -20" stroke="#fff" opacity={0.2} strokeWidth={2} />
    </g>
  );
}

/** Boom-arm microphone: post from the desk, arm across, mic body aimed at the mouth. */
export function Mic({ base, elbow, yoke, aim, s = 1 }: { base: [number, number]; elbow: [number, number]; yoke: [number, number]; aim: [number, number]; s?: number }) {
  const rot = (Math.atan2(aim[1] - yoke[1], aim[0] - yoke[0]) * 180) / Math.PI + 90;
  const arm = `M ${base[0]} ${base[1]} L ${elbow[0]} ${elbow[1]} L ${yoke[0]} ${yoke[1]}`;
  return (
    <g>
      <ellipse cx={base[0]} cy={base[1] + 4} rx={60 * s} ry={10 * s} fill="#000" opacity={0.4} />
      <rect x={base[0] - 46 * s} y={base[1] - 10 * s} width={92 * s} height={14 * s} rx={4} fill="#121316" />
      <path d={arm} fill="none" stroke="#0A0B0D" strokeWidth={13 * s} strokeLinejoin="round" strokeLinecap="round" />
      <path d={arm} fill="none" stroke="#2A2C31" strokeWidth={8 * s} strokeLinejoin="round" strokeLinecap="round" />
      <path d={arm} fill="none" stroke="#5A5E66" strokeWidth={2 * s} strokeLinejoin="round" opacity={0.6} transform="translate(-2 -2)" />
      <circle cx={elbow[0]} cy={elbow[1]} r={10 * s} fill="#1B1C20" stroke="#000" strokeWidth={2} />
      <g transform={`translate(${yoke[0]} ${yoke[1]}) rotate(${rot}) scale(${s})`}>
        <path d="M -30 -40 L -30 6 L 30 6 L 30 -40" fill="none" stroke="#0A0B0D" strokeWidth={8} />
        <rect x={-25} y={-120} width={50} height={124} rx={12} fill="#16171A" stroke="#000" strokeWidth={2} />
        <rect x={-25} y={-70} width={50} height={6} fill="#3A3C42" />
        <rect x={-30} y={-178} width={60} height={76} rx={28} fill="#1E1F23" />
        <rect x={-30} y={-178} width={60} height={76} rx={28} fill="url(#foam)" opacity={0.5} />
        <rect x={-18} y={-170} width={9} height={56} rx={4} fill="#fff" opacity={0.08} />
        <rect x={-14} y={-60} width={6} height={52} rx={3} fill="#fff" opacity={0.08} />
      </g>
      <defs>
        <pattern id="foam" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx={3} cy={3} r={1.2} fill="#000" />
        </pattern>
      </defs>
    </g>
  );
}
