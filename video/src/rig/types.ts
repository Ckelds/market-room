import type React from "react";

export type Viseme = "rest" | "M" | "D" | "A" | "E" | "O" | "U" | "F" | "L";

/** Facial expression parameters; the behaviour engine blends between them. */
export type Expr = {
  brow: number; // both brows up (+) / down (-), px
  browL: number; // extra raise of the screen-left brow
  browR: number;
  worry: number; // inner brow ends up (+) / knitted (-), degrees
  smile: number; // -1..1
  squint: number; // 0..1
  skew: number; // -1..1 mouth pulled sideways
};

export const EXPR: Record<string, Expr> = {
  neutral: { brow: 0, browL: 0, browR: 0, worry: 0, smile: 0.15, squint: 0.05, skew: 0 },
  warm: { brow: 1.5, browL: 0, browR: 0, worry: 0, smile: 0.7, squint: 0.35, skew: 0 },
  explain: { brow: 2.5, browL: 0, browR: 0, worry: 1, smile: 0.2, squint: 0.1, skew: 0 },
  question: { brow: 4, browL: 2.5, browR: 0, worry: 2, smile: 0.25, squint: 0, skew: 0 },
  agree: { brow: 1, browL: 0, browR: 0, worry: 0, smile: 0.55, squint: 0.3, skew: 0 },
  skeptical: { brow: -1, browL: 6, browR: -3, worry: -3, smile: -0.05, squint: 0.3, skew: 0.55 },
  concern: { brow: 2, browL: 0, browR: 0, worry: 12, smile: -0.35, squint: 0.05, skew: 0 },
  enthusiastic: { brow: 5, browL: 0, browR: 0, worry: 0, smile: 0.85, squint: 0.25, skew: 0 },
  listen: { brow: 0.5, browL: 0, browR: 0, worry: 1, smile: 0.25, squint: 0.12, skew: 0 },
};

export type HandShape = "clasp" | "open" | "steeple" | "rest" | "point";

export type Pose = {
  turn: number; // head yaw -1..1 (1 = three-quarter toward screen right)
  tilt: number; // degrees
  nod: number; // px down
  bodyTurn: number; // -1..1
  lean: number; // px forward (down/scale)
  shrug: number; // 0..1
  blink: number; // 0..1
  gazeX: number; // -1..1
  gazeY: number;
  mouth: Viseme;
  open: number; // 0..1.3 jaw openness scale
  expr: Expr;
  breathe: number; // 0..1
  // wrists in host-box coordinates and hand shapes
  wristL: [number, number];
  wristR: [number, number];
  handL: HandShape;
  handR: HandShape;
};

export const REST_L: [number, number] = [262, 702];
export const REST_R: [number, number] = [338, 702];

export const pose = (over: Partial<Pose> = {}): Pose => ({
  turn: 0,
  tilt: 0,
  nod: 0,
  bodyTurn: 0,
  lean: 0,
  shrug: 0,
  blink: 0,
  gazeX: 0,
  gazeY: 0,
  mouth: "rest",
  open: 1,
  expr: EXPR.neutral,
  breathe: 0,
  wristL: REST_L,
  wristR: REST_R,
  handL: "clasp",
  handR: "clasp",
  ...over,
});

export type Look = {
  id: string;
  name: string;
  skin: string;
  skinLight: string;
  skinShade: string;
  skinLine: string;
  blush: string;
  lip: string;
  lipDark: string;
  iris: string;
  brow: string;
  browWeight: number;
  lashes: boolean;
  eyeY: number;
  eyeSpacing: number;
  eyeSize: number;
  mouthY: number;
  mouthW: number;
  noseY: number;
  face: string;
  earX: number; // half-width of the head at the ears
  hairBack: (turn: number) => React.ReactNode;
  hairFront: (turn: number) => React.ReactNode;
  faceExtras?: (turn: number) => React.ReactNode; // under the features
  faceOver?: (turn: number) => React.ReactNode; // over everything on the face
  ears?: (turn: number) => React.ReactNode; // earrings
  body: (p: Pose) => React.ReactNode;
  sleeve: string;
  sleeveShade: string;
  sleeveLine: string;
  cuff: string;
  watch?: "left" | "right";
};
