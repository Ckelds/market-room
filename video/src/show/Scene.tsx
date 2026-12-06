// The studio with both rigged hosts, seen through a camera (cx, cy, zoom) with per-layer parallax.
import React from "react";
import { LookDefs, MAYA, NOLAN } from "../rig/characters";
import { Host } from "../rig/Host";
import type { Pose } from "../rig/types";
import { BackLayer, Chair, Desk, Laptop, Mic, Mug, SetDefs } from "../set/Studio";

export type Cam = { cx: number; cy: number; z: number };
export const WORLD = { w: 1920, h: 1080 };
export const NOLAN_AT = { x: 330, y: 150, s: 0.95 };
export const MAYA_AT = { x: 1000, y: 150, s: 0.95 };
export const DESK_Y = 805;

/** World position of a host-box point. */
export const hostPt = (at: { x: number; y: number; s: number }, px: number, py: number): [number, number] => [at.x + px * at.s, at.y + py * at.s];

function Layer({ cam, depth, w, h, children }: { cam: Cam; depth: number; w: number; h: number; children: React.ReactNode }) {
  const z = 1 + (cam.z - 1) * depth;
  const ox = WORLD.w / 2 + (cam.cx - WORLD.w / 2) * depth;
  const oy = WORLD.h / 2 + (cam.cy - WORLD.h / 2) * depth;
  return <g transform={`translate(${w / 2} ${h / 2}) scale(${z * (h / WORLD.h)}) translate(${-ox} ${-oy})`}>{children}</g>;
}

export function Scene({ nolan, maya, cam, w = 1920, h = 1080, id = "s" }: { nolan: Pose; maya: Pose; cam: Cam; w?: number; h?: number; id?: string }) {
  const at = (a: typeof NOLAN_AT) => `translate(${a.x} ${a.y}) scale(${a.s})`;
  const nm = hostPt(NOLAN_AT, 300 + nolan.turn * 30, 278);
  const mm = hostPt(MAYA_AT, 300 + maya.turn * 30, 274);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <SetDefs />
      <LookDefs />
      <Layer cam={cam} depth={0.72} w={w} h={h}>
        <BackLayer />
      </Layer>
      <Layer cam={cam} depth={0.96} w={w} h={h}>
        <g transform={at(NOLAN_AT)}>
          <Chair x={0} y={0} s={1} />
        </g>
        <g transform={at(MAYA_AT)}>
          <Chair x={0} y={0} s={1} />
        </g>
      </Layer>
      <Layer cam={cam} depth={1} w={w} h={h}>
        <g transform={at(NOLAN_AT)}>
          <Host look={NOLAN} pose={nolan} uid={`${id}n`} part="body" />
        </g>
        <g transform={at(MAYA_AT)}>
          <Host look={MAYA} pose={maya} uid={`${id}m`} part="body" />
        </g>
        <Desk y={DESK_Y} />
        <Laptop x={960} y={DESK_Y + 52} />
        <g transform={at(NOLAN_AT)}>
          <Host look={NOLAN} pose={nolan} uid={`${id}n`} part="arms" />
        </g>
        <g transform={at(MAYA_AT)}>
          <Host look={MAYA} pose={maya} uid={`${id}m`} part="arms" />
        </g>
        <Mic base={[905, DESK_Y + 8]} elbow={[905, 590]} yoke={[800, 610]} aim={nm} s={0.95} />
        <Mic base={[1015, DESK_Y + 8]} elbow={[1015, 590]} yoke={[1120, 610]} aim={mm} s={0.95} />
      </Layer>
      <Layer cam={cam} depth={1.08} w={w} h={h}>
        <Mug x={150} y={DESK_Y + 70} />
        <Mug x={1780} y={DESK_Y + 70} />
      </Layer>
      <rect width={w} height={h} fill="url(#vignette)" />
    </svg>
  );
}
