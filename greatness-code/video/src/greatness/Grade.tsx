import React from "react";
import { AbsoluteFill, random, staticFile, useCurrentFrame } from "remotion";

// Film grain: pre-rendered noise tiles (public/grain/g0-5.png), a different tile and offset every frame. A per-frame
// SVG feTurbulence filter looked the same but took most of the render time on a 4-core machine.
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.085 }) => {
  const frame = useCurrentFrame();
  const tile = Math.floor(random(`gt-${frame}`) * 6);
  const dx = Math.floor(random(`gx-${frame}`) * 512);
  const dy = Math.floor(random(`gy-${frame}`) * 512);
  return (
    <AbsoluteFill style={{ opacity: opacity * 1.6, mixBlendMode: "overlay", pointerEvents: "none",
      backgroundImage: `url(${staticFile(`grain/g${tile}.png`)})`, backgroundRepeat: "repeat",
      backgroundPosition: `${-dx}px ${-dy}px` }} />
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.62 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

// A slow, faint brightness flicker like a projector, so stills do not feel frozen.
export const useFlicker = () => {
  const frame = useCurrentFrame();
  return 1 + (random(`f-${Math.floor(frame / 2)}`) - 0.5) * 0.025;
};
