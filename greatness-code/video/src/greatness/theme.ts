// The Greatness Code: black, warm gold, bronze and ivory (the owner's production guide). Pictures keep their colour
// under a warm, cinematic grade; AI illustrations are always labelled as such on screen.
export const C = {
  bg: "#101014",
  panel: "#18171B",
  white: "#F5F0E8",
  dim: "rgba(245,240,232,0.64)",
  gold: "#D3AA64",
  goldDeep: "#A9824A",
  bronze: "#8C6240",
  shadow: "rgba(0,0,0,0.78)",
};

export const F = {
  title: "Marcellus, Georgia, serif",
  quote: "Cormorant, Georgia, serif",
  ui: "Inter, Helvetica, Arial, sans-serif",
};

export const PHOTO_GRADE = "sepia(0.32) saturate(0.82) contrast(1.1) brightness(0.9)";
// photos taken in 1950 or later keep some colour and no "old print" warmth, so they never pass for period material
export const MODERN_GRADE = "sepia(0.18) saturate(0.85) contrast(1.06) brightness(0.92)";
export const gradeFor = (m?: { modern?: boolean }) => (m?.modern ? MODERN_GRADE : PHOTO_GRADE);

export type Media = { src: string; kind: "photo" | "film"; w: number; h: number; label: string; seconds?: number;
  modern?: boolean; ai?: boolean };

export type Shot = {
  type: string;
  asset?: string;
  zoom?: [number, number];
  focus?: [number, number];
  fit?: "cover" | "frame";
  move?: "in" | "out" | "left" | "right" | "up" | "down";
  start?: number;
  end?: number;
  at?: string;
  autoMove?: boolean;
  from?: number | string;
  to?: number | string;
  kicker?: string;
  title?: string;
  value?: string;
  unit?: string;
  sub?: string;
  text?: string;
  items?: string[];
  n?: number;
  speaker?: string;
  when?: string;
  fact?: string;
  labels?: string[];
  left?: { asset: string; label: string; value: string };
  right?: { asset: string; label: string; value: string };
};

export type Scene = { start: number; end: number; chapter: number; silent: boolean; shots: Shot[] };
export type Word = { text: string; start: number; end: number; key: boolean };
export type Caption = { start: number; end: number; words: Word[] };
