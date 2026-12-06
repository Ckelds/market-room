import React from "react";
import { AbsoluteFill } from "remotion";
import { EXPR, pose } from "../rig/types";
import { Scene } from "./Scene";

export const WideStill: React.FC<{ cx: number; cy: number; z: number }> = ({ cx, cy, z }) => (
  <AbsoluteFill style={{ background: "#0C1422" }}>
    <Scene
      cam={{ cx, cy, z }}
      nolan={pose({ turn: 0.5, bodyTurn: 0.35, expr: EXPR.warm, mouth: "E", handR: "open", handL: "rest", wristR: [400, 560], wristL: [250, 700] })}
      maya={pose({ turn: -0.55, bodyTurn: -0.35, expr: EXPR.listen, handL: "steeple", handR: "steeple", wristL: [262, 640], wristR: [338, 640] })}
    />
  </AbsoluteFill>
);

export const HeadsStill: React.FC = () => {
  const cams = [
    { cx: 615, cy: 360, z: 3.2, n: { turn: 0 }, m: {} },
    { cx: 615, cy: 360, z: 3.2, n: { turn: 0.55 }, m: {} },
    { cx: 1290, cy: 360, z: 3.2, n: {}, m: { turn: 0 } },
    { cx: 1290, cy: 360, z: 3.2, n: {}, m: { turn: -0.55 } },
  ];
  return (
    <AbsoluteFill style={{ background: "#0C1422", flexDirection: "row", flexWrap: "wrap" }}>
      {cams.map((c, i) => (
        <div key={i} style={{ position: "relative", width: 960, height: 540, overflow: "hidden" }}>
          <Scene id={`h${i}`} w={960} h={540} cam={{ cx: c.cx, cy: c.cy, z: c.z }} nolan={pose({ ...c.n })} maya={pose({ ...c.m })} />
        </div>
      ))}
    </AbsoluteFill>
  );
};
