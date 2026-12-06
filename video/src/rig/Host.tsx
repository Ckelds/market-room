// A whole rigged host. Layers back to front: back hair, torso, head (turn/tilt/nod/shrug), and, in a separate
// pass drawn after the desk, the forearms and hands (wrist targets and hand shapes from the pose).
import React from "react";
import { HEAD } from "./characters";
import { Head } from "./Head";
import type { HandShape, Look, Pose } from "./types";

const ELBOW_L: [number, number] = [128, 662];
const ELBOW_R: [number, number] = [472, 662];

function Finger({ a, b, w, skin, line }: { a: [number, number]; b: [number, number]; w: number; skin: string; line: string }) {
  const d = `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`;
  return (
    <>
      <path d={d} stroke={line} strokeWidth={w + 2.4} strokeLinecap="round" />
      <path d={d} stroke={skin} strokeWidth={w} strokeLinecap="round" />
    </>
  );
}

/** One hand in local coordinates: origin at the wrist, +x along the forearm, thumb toward -y. */
function Hand({ shape, skin, line, shade }: { shape: HandShape; skin: string; line: string; shade: string }) {
  const palm = "M -2 -15 C 10 -19 28 -19 36 -13 L 38 13 C 28 19 10 19 -2 15 Z";
  let fingers: [[number, number], [number, number], number][] = [];
  let thumb: [[number, number], [number, number]] = [[12, -14], [28, -22]];
  if (shape === "open") {
    fingers = [[[36, -11], [60, -19], 9], [[38, -4], [65, -7], 9.5], [[38, 3], [64, 5], 9.5], [[36, 10], [57, 16], 8.5]];
    thumb = [[10, -15], [26, -32]];
  } else if (shape === "point") {
    fingers = [[[36, -10], [68, -12], 9.5], [[36, -2], [46, 2], 10], [[36, 5], [45, 8], 10], [[34, 11], [42, 13], 9]];
  } else {
    // rest / steeple: fingers together, relaxed
    fingers = [[[36, -9], [57, -9], 9], [[38, -3], [61, -2], 9.5], [[38, 3], [60, 4], 9.5], [[36, 9], [55, 10], 8.5]];
  }
  return (
    <g>
      {fingers.map(([a, b, w], i) => (
        <Finger key={i} a={a} b={b} w={w} skin={skin} line={line} />
      ))}
      <path d={palm} fill={skin} stroke={line} strokeWidth={1.8} />
      <path d="M 8 6 C 18 10 28 10 34 6" fill="none" stroke={shade} strokeWidth={3} opacity={0.6} strokeLinecap="round" />
      <Finger a={thumb[0]} b={thumb[1]} w={10} skin={skin} line={line} />
    </g>
  );
}

function Forearm({ look, elbow, wrist, side, shape, steepleAt }: { look: Look; elbow: [number, number]; wrist: [number, number]; side: -1 | 1; shape: HandShape; steepleAt?: [number, number] }) {
  const dx = wrist[0] - elbow[0];
  const dy = wrist[1] - elbow[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const we = 31;
  const ww = 22;
  const p = (pt: [number, number], k: number) => `${pt[0] + nx * k} ${pt[1] + ny * k}`;
  const sleeve = `M ${p(elbow, we)} L ${p(wrist, ww)} L ${p(wrist, -ww)} L ${p(elbow, -we)} Z`;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  let handAng = ang;
  if (shape === "steeple" && steepleAt) handAng = (Math.atan2(steepleAt[1] - wrist[1], steepleAt[0] - wrist[0]) * 180) / Math.PI;
  // thumb up on both hands: mirror the left hand's local y
  const flip = side < 0 ? -1 : 1;
  const watch = (look.watch === "left" && side < 0) || (look.watch === "right" && side > 0);
  return (
    <g>
      <path d={sleeve} fill={look.sleeve} stroke={look.sleeveLine} strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M ${p(elbow, -we * 0.9)} L ${p(wrist, -ww * 0.9)}`} stroke={look.sleeveShade} strokeWidth={12} opacity={0.7} />
      <g transform={`translate(${wrist[0]} ${wrist[1]}) rotate(${ang})`}>
        <rect x={-8} y={-ww - 1} width={14} height={ww * 2 + 2} rx={4} fill={look.cuff} stroke={look.sleeveLine} strokeWidth={1.2} />
        {watch && <rect x={4} y={-13} width={14} height={26} rx={4} fill="#C9A15E" stroke="#5A4524" strokeWidth={1.5} />}
      </g>
      <g transform={`translate(${wrist[0] + Math.cos((ang * Math.PI) / 180) * 6} ${wrist[1] + Math.sin((ang * Math.PI) / 180) * 6}) rotate(${handAng}) scale(1 ${flip})`}>
        <Hand shape={shape} skin={look.skin} line={look.skinLine} shade={look.skinShade} />
      </g>
    </g>
  );
}

function Clasped({ look, at }: { look: Look; at: [number, number] }) {
  const [x, y] = at;
  return (
    <g transform={`translate(${x - 300} ${y - 702})`}>
      <path d="M 250 690 C 270 672 318 670 338 688 C 352 702 342 724 306 730 C 276 734 252 724 250 690 Z" fill={look.skin} stroke={look.skinLine} strokeWidth={2} />
      <path d="M 346 686 C 326 670 282 672 266 690 C 256 704 268 726 300 730 C 330 732 350 718 346 686 Z" fill={look.skin} stroke={look.skinLine} strokeWidth={2} />
      <path d="M 282 700 C 296 696 312 698 326 704 M 280 712 C 296 708 314 710 328 716" fill="none" stroke={look.skinLine} strokeWidth={1.5} opacity={0.5} strokeLinecap="round" />
      <path d="M 330 686 C 322 680 312 680 304 684" fill="none" stroke={look.skinLine} strokeWidth={1.5} opacity={0.6} strokeLinecap="round" />
      <path d="M 270 700 C 286 696 300 698 316 702" fill="none" stroke={look.skinShade} strokeWidth={3} opacity={0.5} />
    </g>
  );
}

export function Arms({ look, pose }: { look: Look; pose: Pose }) {
  const lift = (w: [number, number], e: [number, number]): [number, number] => [e[0] + (w[0] - e[0]) * 0.12, e[1] + Math.min(0, w[1] - 700) * 0.25];
  const eL = lift(pose.wristL, ELBOW_L);
  const eR = lift(pose.wristR, ELBOW_R);
  const clasp = pose.handL === "clasp" && pose.handR === "clasp";
  const steeple: [number, number] = [(pose.wristL[0] + pose.wristR[0]) / 2, Math.min(pose.wristL[1], pose.wristR[1]) - 56];
  return (
    <g>
      {clasp ? (
        <>
          <Forearm look={look} elbow={eL} wrist={[pose.wristL[0] - 24, pose.wristL[1] + 4]} side={-1} shape="rest" />
          <Forearm look={look} elbow={eR} wrist={[pose.wristR[0] + 24, pose.wristR[1] + 4]} side={1} shape="rest" />
          <Clasped look={look} at={[(pose.wristL[0] + pose.wristR[0]) / 2, (pose.wristL[1] + pose.wristR[1]) / 2]} />
        </>
      ) : (
        <>
          <Forearm look={look} elbow={eL} wrist={pose.wristL} side={-1} shape={pose.handL === "clasp" ? "rest" : pose.handL} steepleAt={steeple} />
          <Forearm look={look} elbow={eR} wrist={pose.wristR} side={1} shape={pose.handR === "clasp" ? "rest" : pose.handR} steepleAt={steeple} />
        </>
      )}
    </g>
  );
}

const HEAD_SCALE = 1.02;

export function Host({ look, pose, uid, part = "all" }: { look: Look; pose: Pose; uid: string; part?: "all" | "body" | "arms" }) {
  if (part === "arms") return <Arms look={look} pose={pose} />;
  const sh = pose.shrug * 10;
  const br = pose.breathe * 2.5;
  const headT = `translate(${HEAD.x + pose.turn * 6 + pose.bodyTurn * 8} ${HEAD.y + pose.nod - br - sh + pose.lean * 0.6}) rotate(${pose.tilt}) scale(${HEAD_SCALE})`;
  return (
    <g>
      <g transform={headT}>{look.hairBack(pose.turn)}</g>
      <g transform={`translate(0 ${-br - sh * 0.8 + pose.lean * 0.4})`}>{look.body(pose)}</g>
      <g transform={headT}>
        <Head look={look} pose={pose} uid={uid} />
      </g>
      {part === "all" && <Arms look={look} pose={pose} />}
    </g>
  );
}
