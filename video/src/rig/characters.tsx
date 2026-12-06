// Nolan Reed (anchor) and Maya Chen (analyst), drawn in code from the owner's reference images (assets/hosts/).
// Fictional people. Host box: 600 x 760; head centre HEAD; the desk top sits at about y = 690.
import React from "react";
import { foreshorten, projX, sphereZ, turnPath } from "./geom";
import type { Look, Pose } from "./types";

export const HEAD = { x: 300, y: 196 };

const sil = { kind: "sil" as const };
const surf = { kind: "surf" as const };
// side curtains of hair sit beside the face and swing less than the face does
const hairSurf = { kind: "surf" as const, z: (x: number, y: number) => sphereZ(x, y) * Math.max(0.3, Math.min(1, 1.7 - Math.abs(x) / 90)) };

export function mix(a: string, b: string, k: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join("");
}

// ------------------------------------------------------------------ Nolan Reed
const N = {
  skin: "#DDA67E",
  skinLight: "#EDC3A0",
  skinShade: "#B98060",
  skinLine: "#6E4430",
  hair: "#2C1E17",
  hairMid: "#3E2B20",
  hairHi: "#6A4C38",
  jacket: "#1C2A47",
  jacketLight: "#2A3B5E",
  jacketShade: "#121C33",
  jacketLine: "#0A1222",
  shirt: "#F2F4F6",
  shirtShade: "#CBD3DD",
};

function nolanHairFront(t: number) {
  const outer = turnPath("M -77 4 C -84 -24 -90 -62 -82 -98 C -74 -134 -36 -166 6 -160 C 30 -172 66 -160 82 -134 C 94 -112 92 -70 84 -36 L 80 4 L 77 -36", t, sil);
  const line = turnPath(
    "L 72 -50 C 70 -56 68 -60 66 -62 C 58 -72 48 -80 40 -88 C 28 -84 14 -90 4 -100 C -10 -94 -30 -94 -44 -86 C -56 -80 -64 -74 -68 -64 C -71 -58 -72 -54 -72 -50",
    t,
    surf,
  );
  const close = turnPath("L -76 -36 L -77 4 Z", t, sil);
  const strands = [
    "M -52 -126 C -32 -142 -8 -144 12 -132",
    "M 20 -142 C 44 -148 66 -138 80 -116",
    "M -74 -98 C -64 -116 -48 -126 -32 -128",
    "M 36 -90 C 24 -104 32 -122 50 -116",
    "M -10 -94 C -20 -108 -12 -126 6 -126",
    "M 58 -76 C 56 -92 64 -106 76 -102",
  ].map((d) => turnPath(d, t, surf));
  const dark = ["M -40 -110 C -24 -122 -6 -122 8 -112", "M 40 -120 C 56 -124 70 -114 76 -98", "M -74 -60 C -72 -80 -62 -96 -50 -104"].map((d) => turnPath(d, t, surf));
  return (
    <g>
      <path d={`${outer} ${line} ${close}`} fill={N.hair} stroke="#170F0B" strokeWidth={1.8} strokeLinejoin="round" />
      {dark.map((d, i) => (
        <path key={`d${i}`} d={d} fill="none" stroke="#160E0A" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      ))}
      {strands.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={i % 2 ? N.hairMid : N.hairHi} strokeWidth={i % 2 ? 5 : 4} strokeLinecap="round" opacity={0.85} />
      ))}
    </g>
  );
}

function nolanExtras(t: number) {
  const jaw = turnPath(
    "M -72 60 C -66 100 -32 122 0 124 C 32 122 66 100 72 60 C 56 94 30 108 0 110 C -30 108 -56 94 -72 60 Z",
    t,
    { kind: "sil", c: (_x, y) => (y - 30) * 0.62, b: (x) => Math.abs(x) * 0.75 },
  );
  const lineL = turnPath("M -27 48 C -34 60 -34 72 -29 82", t, surf);
  const lineR = turnPath("M 27 48 C 34 60 34 72 29 82", t, surf);
  const crowL = turnPath("M -60 -6 L -66 -10 M -60 0 L -67 0", t, surf);
  const crowR = turnPath("M 60 -6 L 66 -10 M 60 0 L 67 0", t, surf);
  return (
    <g>
      <path d={jaw} fill="#7A5A48" opacity={0.14} />
      <path d={lineL} fill="none" stroke={N.skinLine} strokeWidth={1.3} opacity={0.2} strokeLinecap="round" />
      <path d={lineR} fill="none" stroke={N.skinLine} strokeWidth={1.3} opacity={0.2 * foreshorten(27, t)} strokeLinecap="round" />
      <path d={crowL} stroke={N.skinLine} strokeWidth={1} opacity={0.25} />
      <path d={crowR} stroke={N.skinLine} strokeWidth={1} opacity={0.25 * foreshorten(60, t)} />
    </g>
  );
}

function nolanBody(p: Pose) {
  const v = p.bodyTurn * 24;
  const cx = 300 + v;
  return (
    <g>
      {/* neck */}
      <path d="M 266 280 L 262 380 L 338 380 L 334 280 Z" fill={N.skin} />
      <path d="M 266 296 C 284 330 316 330 334 296 L 334 344 C 312 356 288 356 266 344 Z" fill={N.skinShade} opacity={0.8} />
      {/* jacket */}
      <path
        d="M 254 346 C 214 354 164 360 130 376 C 98 392 86 430 82 488 L 74 790 L 526 790 L 518 488 C 514 430 502 392 470 376 C 436 360 386 354 346 346 Z"
        fill="url(#nolanJacket)"
        stroke={N.jacketLine}
        strokeWidth={2.5}
      />
      <path d="M 82 488 C 86 430 98 392 130 376 C 138 384 126 452 122 790 L 74 790 Z" fill={N.jacketShade} opacity={0.9} />
      <path d="M 470 376 C 490 392 506 420 514 470" fill="none" stroke="#28C2B4" strokeWidth={3} opacity={0.35} strokeLinecap="round" />
      <path d="M 88 470 C 94 410 116 386 160 370" fill="none" stroke="#E7AE55" strokeWidth={2.5} opacity={0.25} strokeLinecap="round" />
      {/* open-collar shirt with a V of skin */}
      <path d={`M 258 344 L ${cx} 520 L 342 344 Z`} fill={N.shirt} />
      <path d={`M 268 346 L ${cx} 432 L 332 346 Z`} fill={N.skin} />
      <path d={`M 276 346 L ${cx} 420 L 324 346`} fill={N.skinShade} opacity={0.35} />
      <path d={`M 258 340 L 236 392 L 284 420 L ${cx - 6} 436 L 268 346 Z`} fill={N.shirt} stroke={N.shirtShade} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M 342 340 L 364 392 L 316 420 L ${cx + 6} 436 L 332 346 Z`} fill={N.shirt} stroke={N.shirtShade} strokeWidth={2} strokeLinejoin="round" />
      <path d={`M ${cx} 436 L ${cx} 600`} stroke={N.shirtShade} strokeWidth={2} />
      {[470, 530].map((y) => (
        <circle key={y} cx={cx + 6} cy={y} r={3} fill={N.shirtShade} />
      ))}
      {/* lapels */}
      <path d={`M 254 346 L 222 404 L 244 420 L 224 434 L ${cx - 4} 640 L ${cx - 34} 520 L 262 380 Z`} fill={N.jacketShade} stroke={N.jacketLine} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={`M 346 346 L 378 404 L 356 420 L 376 434 L ${cx + 4} 640 L ${cx + 34} 520 L 338 380 Z`} fill={N.jacketShade} stroke={N.jacketLine} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 384 478 L 440 472" stroke={N.jacketLine} strokeWidth={3} />
      <path d="M 140 384 C 128 450 124 560 126 790" fill="none" stroke={N.jacketLine} strokeWidth={2.5} opacity={0.6} />
      <path d="M 460 384 C 472 450 476 560 474 790" fill="none" stroke={N.jacketLine} strokeWidth={2.5} opacity={0.6} />
    </g>
  );
}

export const NOLAN: Look = {
  id: "nolan",
  name: "Nolan Reed",
  skin: N.skin,
  skinLight: N.skinLight,
  skinShade: N.skinShade,
  skinLine: N.skinLine,
  blush: "#C9785F",
  lip: "#B97A68",
  lipDark: "#7A4A3C",
  iris: "#6B4A2A",
  brow: "#2A1D16",
  browWeight: 1.3,
  lashes: false,
  eyeY: -4,
  eyeSpacing: 32,
  eyeSize: 1.1,
  mouthY: 80,
  mouthW: 1.1,
  noseY: 46,
  face: "M 0 -122 C 50 -122 82 -90 82 -30 C 82 -6 80 14 78 30 C 76 56 74 76 64 92 C 52 112 30 124 0 125 C -30 124 -52 112 -64 92 C -74 76 -76 56 -78 30 C -80 14 -82 -6 -82 -30 C -82 -90 -50 -122 0 -122 Z",
  earX: 79,
  hairBack: (t) => (
    <path d={turnPath("M -84 10 C -92 -50 -84 -120 0 -144 C 84 -120 92 -50 84 10 C 82 40 64 66 36 72 L -36 72 C -64 66 -82 40 -84 10 Z", t, sil)} fill={N.hair} />
  ),
  hairFront: nolanHairFront,
  faceExtras: nolanExtras,
  body: nolanBody,
  sleeve: N.jacket,
  sleeveShade: N.jacketShade,
  sleeveLine: N.jacketLine,
  cuff: N.shirt,
  watch: "right",
};

// ------------------------------------------------------------------ Maya Chen
const M = {
  skin: "#EDC4A2",
  skinLight: "#F8DCC2",
  skinShade: "#CF9C7C",
  skinLine: "#8A5A42",
  hair: "#18151A",
  hairMid: "#2A262D",
  hairHi: "#4A4450",
  blazer: "#9A8F82",
  blazerLight: "#ADA396",
  blazerShade: "#776E63",
  blazerLine: "#463F37",
  top: "#F2EADC",
  topShade: "#D8CDB9",
};

function mayaHairBack(t: number) {
  return (
    <path
      d={turnPath(
        "M -108 196 C -122 140 -126 40 -114 -40 C -104 -120 -52 -160 4 -160 C 62 -160 108 -122 116 -48 C 124 20 120 120 122 194 C 108 210 92 204 80 212 C 68 200 54 194 46 186 L -36 188 C -58 202 -84 212 -108 196 Z",
        t,
        sil,
      )}
      fill={M.hair}
    />
  );
}

function mayaHairFront(t: number) {
  const shape = turnPath(
    "M -36 -152 C 26 -158 88 -130 98 -64 C 102 -40 94 -16 84 -2 C 82 -26 74 -48 58 -62 C 40 -80 12 -96 -16 -102 C -44 -96 -64 -66 -70 -10 C -73 50 -62 120 -70 160 C -74 180 -88 196 -104 200 C -98 188 -108 176 -110 150 C -116 90 -118 30 -112 -30 C -106 -100 -80 -148 -36 -152 Z",
    t,
    hairSurf,
  );
  const hi = [
    "M -30 -144 C 14 -150 58 -136 84 -104",
    "M -60 -120 C -40 -136 -10 -140 20 -134",
    "M -98 -40 C -102 20 -96 90 -92 150",
    "M -84 -70 C -88 -10 -82 60 -84 130",
    "M -36 -140 C -60 -120 -76 -80 -80 -30",
    "M 40 -110 C 62 -100 80 -80 92 -50",
    "M -10 -112 C 20 -100 46 -84 64 -64",
  ].map((d) => turnPath(d, t, hairSurf));
  const part = turnPath("M -34 -154 C -40 -140 -44 -124 -48 -110", t, surf);
  return (
    <g>
      <path d={shape} fill={M.hair} stroke="#060507" strokeWidth={1.6} strokeLinejoin="round" />
      {hi.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={i % 2 ? M.hairMid : M.hairHi} strokeWidth={i < 2 ? 7 : 4} strokeLinecap="round" opacity={0.8} />
      ))}
      <path d={part} fill="none" stroke="#060507" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  );
}

function mayaEars(t: number) {
  // hair is tucked behind the screen-right ear; a gold hoop shows there
  if (t > 0.35) return null;
  const x = projX(75, MAYA.eyeY + 44, t, sil) - 1;
  return <circle cx={x} cy={MAYA.eyeY + 52} r={7} fill="none" stroke="#E7AE55" strokeWidth={2.6} />;
}

function mayaBody(p: Pose) {
  const v = p.bodyTurn * 24;
  const cx = 300 + v;
  const ribs = [];
  for (let x = 262; x <= 338; x += 9) ribs.push(<line key={x} x1={x + (cx - 300)} y1={392} x2={x + (cx - 300) * 1.4} y2={640} stroke={M.topShade} strokeWidth={1.2} opacity={0.55} />);
  return (
    <g>
      <path d="M 270 286 L 266 382 L 334 382 L 330 286 Z" fill={M.skin} />
      <path d="M 270 300 C 288 330 312 330 330 300 L 330 340 C 310 350 290 350 270 340 Z" fill={M.skinShade} opacity={0.75} />
      <path
        d="M 260 350 C 224 358 180 364 154 378 C 126 394 116 430 112 486 L 106 790 L 494 790 L 488 486 C 484 430 474 394 446 378 C 420 364 376 358 340 350 Z"
        fill="url(#mayaBlazer)"
        stroke={M.blazerLine}
        strokeWidth={2.5}
      />
      <path d="M 112 486 C 116 430 126 394 154 378 C 162 400 152 470 150 790 L 106 790 Z" fill={M.blazerShade} opacity={0.9} />
      <path d="M 446 378 C 466 394 480 420 486 466" fill="none" stroke="#28C2B4" strokeWidth={3} opacity={0.3} strokeLinecap="round" />
      {/* cream ribbed top with a scoop neckline */}
      <path d={`M 250 352 C 238 430 248 540 ${cx} 660 C 352 540 362 430 350 352 Z`} fill={M.top} />
      <g clipPath="url(#mayaTop)">{ribs}</g>
      <clipPath id="mayaTop">
        <path d={`M 250 352 C 238 430 248 540 ${cx} 660 C 352 540 362 430 350 352 Z`} />
      </clipPath>
      <path d="M 262 352 C 270 392 330 392 338 352" fill={M.skin} />
      <path d="M 262 352 C 270 392 330 392 338 352" fill="none" stroke={M.topShade} strokeWidth={3} />
      <path d={`M 256 352 L 218 408 L 240 424 L 224 438 L ${cx - 8} 660 L ${cx - 26} 560 C 250 500 244 420 256 352 Z`} fill={M.blazerShade} stroke={M.blazerLine} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={`M 344 352 L 382 408 L 360 424 L 376 438 L ${cx + 8} 660 L ${cx + 26} 560 C 350 500 356 420 344 352 Z`} fill={M.blazerShade} stroke={M.blazerLine} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 162 386 C 152 460 150 580 152 790" fill="none" stroke={M.blazerLine} strokeWidth={2.2} opacity={0.55} />
      <path d="M 438 386 C 448 460 450 580 448 790" fill="none" stroke={M.blazerLine} strokeWidth={2.2} opacity={0.55} />
    </g>
  );
}

export const MAYA: Look = {
  id: "maya",
  name: "Maya Chen",
  skin: M.skin,
  skinLight: M.skinLight,
  skinShade: M.skinShade,
  skinLine: M.skinLine,
  blush: "#E08E80",
  lip: "#B8626A",
  lipDark: "#7E3B42",
  iris: "#4A3122",
  brow: "#1C1719",
  browWeight: 0.7,
  lashes: true,
  eyeY: -4,
  eyeSpacing: 31,
  eyeSize: 1.14,
  mouthY: 76,
  mouthW: 1.04,
  noseY: 42,
  face: "M 0 -120 C 48 -120 78 -88 78 -30 C 78 -6 77 14 74 32 C 70 58 62 80 48 98 C 34 114 18 124 0 125 C -18 124 -34 114 -48 98 C -62 80 -70 58 -74 32 C -77 14 -78 -6 -78 -30 C -78 -88 -48 -120 0 -120 Z",
  earX: 75,
  hairBack: mayaHairBack,
  hairFront: mayaHairFront,
  ears: mayaEars,
  body: mayaBody,
  sleeve: M.blazer,
  sleeveShade: M.blazerShade,
  sleeveLine: M.blazerLine,
  cuff: M.top,
  watch: "left",
};

export function LookDefs() {
  return (
    <defs>
      <linearGradient id="nolanJacket" x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0%" stopColor={N.jacketShade} />
        <stop offset="55%" stopColor={N.jacket} />
        <stop offset="100%" stopColor={N.jacketLight} />
      </linearGradient>
      <linearGradient id="mayaBlazer" x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0%" stopColor={M.blazerShade} />
        <stop offset="55%" stopColor={M.blazer} />
        <stop offset="100%" stopColor={M.blazerLight} />
      </linearGradient>
    </defs>
  );
}
