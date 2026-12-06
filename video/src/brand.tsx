// The Market Room show mark and broadcast chrome (palette #0C1422 / #28C2B4 / #F1F5F9 / #E7AE55).
import React from "react";
import { C, FONT } from "./theme";

/** The show mark: two candles, teal and amber, in a rounded square. */
export const Logo: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <rect x={1.5} y={1.5} width={61} height={61} rx={16} fill={C.navy} stroke={C.teal} strokeWidth={3} />
    <line x1={21} y1={18} x2={21} y2={56} stroke={C.teal} strokeWidth={2.5} />
    <rect x={16} y={26} width={10} height={24} rx={3} fill={C.teal} />
    <line x1={43} y1={8} x2={43} y2={48} stroke={C.amber} strokeWidth={2.5} />
    <rect x={38} y={14} width={10} height={28} rx={3} fill={C.amber} />
  </svg>
);

export const Wordmark: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: size * 0.18, color: C.white, whiteSpace: "nowrap" }}>
    THE <span style={{ color: C.teal }}>MARKET</span> ROOM
  </span>
);

export const OnAir: React.FC<{ on: boolean; pulse: number; scale?: number }> = ({ on, pulse, scale = 1 }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10 * scale,
      padding: `${8 * scale}px ${16 * scale}px`,
      borderRadius: 10 * scale,
      background: on ? "rgba(58,42,18,0.92)" : "rgba(26,34,50,0.9)",
      border: `${2.5 * scale}px solid ${on ? C.amber : "#2A3446"}`,
      boxShadow: on ? `0 0 ${24 * scale}px rgba(231,174,85,0.45)` : "none",
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 20 * scale,
      letterSpacing: 3 * scale,
      color: on ? C.amber : "#55627A",
    }}
  >
    <div style={{ width: 13 * scale, height: 13 * scale, borderRadius: 99, background: on ? "#FF6B5E" : "#3A4558", opacity: on ? 0.65 + 0.35 * pulse : 1 }} />
    ON AIR
  </div>
);
