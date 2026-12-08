import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile, useVideoConfig } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import landTopo from "world-atlas/land-50m.json";
import { C, F, Media, PHOTO_GRADE, Shot, gradeFor } from "./theme";
import { useFlicker } from "./Grade";

export type VisualProps = { shot: Shot; media: Record<string, Media>; t: number; dur: number };

const ease = Easing.bezier(0.33, 0, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fadeUp = (t: number, delay = 0, len = 0.6) => interpolate(t, [delay, delay + len], [0, 1], { ...clamp, easing: ease });

// ------------------------------------------------------------------ photo (Ken Burns)

// Camera moves: push in, pull out, pan left/right, tilt up/down. The script's zoom pair sets the size of the move;
// pans and tilts stay inside the picture (the shift never exceeds what the scale leaves spare).
const kenBurns = (shot: Shot, t: number, dur: number) => {
  const [z0, z1] = shot.zoom ?? [1.0, 1.08];
  const amp = Math.max(0.06, Math.abs(z1 - z0));
  const p = interpolate(t, [0, Math.max(dur, 0.1)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const [fx, fy] = shot.focus ?? [0.5, 0.5];
  const origin = `${fx * 100}% ${fy * 100}%`;
  const move = shot.move ?? (z1 >= z0 ? "in" : "out");
  if (move === "in" || move === "out") {
    const z = move === "in" ? 1 + amp * p : 1 + amp * (1 - p);
    return { transform: `scale(${z})`, transformOrigin: origin };
  }
  const sc = 1 + amp;
  const room = (0.9 * (sc - 1) / (2 * sc)) * 100; // % of the element that can slide without showing an edge
  const d = (move === "left" || move === "up" ? 1 : -1) * room * (1 - 2 * p);
  const tr = move === "left" || move === "right" ? `translateX(${d}%)` : `translateY(${d}%)`;
  return { transform: `scale(${sc}) ${tr}`, transformOrigin: "50% 50%" };
};

// The blurred backdrop is a small copy blurred once by the pipeline (<name>.blur.jpg); a CSS blur of a 3200 px scan
// every frame took half of the render time.
const Blurred: React.FC<{ src: string; dark?: number; drift?: number }> = ({ src, dark = 0.55, drift = 0 }) => (
  <AbsoluteFill>
    <Img src={staticFile(src.replace(/\.[a-z0-9]+$/i, ".blur.jpg"))} style={{ width: "100%", height: "100%",
      objectFit: "cover", filter: `${PHOTO_GRADE} brightness(${1 - dark})`, transform: `scale(${1.15 + 0.05 * drift})` }} />
  </AbsoluteFill>
);

export const Photo: React.FC<VisualProps> = ({ shot, media, t, dur }) => {
  const m = media[shot.asset!];
  const { width, height } = useVideoConfig();
  const flicker = useFlicker();
  if (!m) return null;
  const ar = m.w / m.h;
  // STUDIO.md rule 5: a picture under 1080 px on its short side is never blown up full-screen; it is shown whole
  const small = Math.min(m.w, m.h) < 1080;
  const frame = small || (width < height ? (m.w > m.h || shot.fit === "frame") : (shot.fit === "frame" || ar < 0.5 || ar > (width / height) * 1.6));
  const grade = gradeFor(m);
  let kb: React.CSSProperties = kenBurns(shot, t, dur);
  if (!frame && width > height && ar < 1.3 && (shot.autoMove || !shot.move)) {
    // a portrait-shaped photo on a 16:9 screen: fill the width and tilt slowly across the photo around its focus
    const [, fy] = shot.focus ?? [0.5, 0.35];
    const p = interpolate(t, [0, Math.max(dur, 0.1)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
    const y = Math.max(0, Math.min(100, fy * 100 - 14 + 28 * p));
    kb = { objectPosition: `50% ${y}%`, transform: "scale(1.04)" };
  }
  if (!frame) {
    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.bg }}>
        <Img src={staticFile(m.src)} style={{ width: "100%", height: "100%", objectFit: "cover",
          filter: `${grade} brightness(${0.96 * flicker})`, ...kb }} />
      </AbsoluteFill>
    );
  }
  if (width < height && m.w > m.h && shot.fit !== "frame" && !small) {
    const w = width * 0.94;
    const h = Math.min(w / 0.8, height * 0.62);
    const [fx, fy] = shot.focus ?? [0.5, 0.5];
    return (
      <AbsoluteFill style={{ backgroundColor: C.bg }}>
        <Blurred src={m.src} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: w, height: h, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
            outline: `1px solid rgba(211,183,117,0.35)`, outlineOffset: 10 }}>
            <Img src={staticFile(m.src)} style={{ width: "100%", height: "100%", objectFit: "cover",
              objectPosition: `${fx * 100}% ${fy * 100}%`, filter: `${grade} brightness(${0.98 * flicker})`, ...kb }} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  // framed: the whole photo, on a blurred copy of itself
  const maxW = width * (width > height ? 0.8 : 0.9);
  const maxH = height * (width > height ? 0.86 : 0.6);
  const s = Math.min(maxW / m.w, maxH / m.h, 1.7); // never blow a small scan up more than 1.7x
  const w = m.w * s;
  const h = m.h * s;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Blurred src={m.src} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: w, height: h, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
          outline: `1px solid rgba(211,183,117,0.35)`, outlineOffset: 10 }}>
          <Img src={staticFile(m.src)} style={{ width: "100%", height: "100%", objectFit: "cover",
            filter: `${grade} brightness(${0.98 * flicker})`, ...kb }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ film

export const Film: React.FC<VisualProps> = ({ shot, media }) => {
  const m = media[shot.asset!];
  const { width, height, fps } = useVideoConfig();
  if (!m) return null;
  const from = Number(shot.from ?? 0);
  const to = Number(shot.to ?? from + 10);
  const maxW = width * (width > height ? 0.82 : 0.94);
  const maxH = height * (width > height ? 0.72 : 0.55);
  const s = Math.min(maxW / m.w, maxH / m.h);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0b0c", alignItems: "center", justifyContent: "center",
      paddingTop: width > height ? 70 : 0 }}>
      <div style={{ width: m.w * s, height: m.h * s, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.75)",
        outline: `1px solid rgba(211,183,117,0.35)`, outlineOffset: 10 }}>
        <OffthreadVideo src={staticFile(m.src)} muted trimBefore={Math.round(from * fps)}
          trimAfter={Math.round(to * fps)}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) sepia(0.12) contrast(1.05)" }} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ cards

const Rule: React.FC<{ t: number; delay?: number; w?: number }> = ({ t, delay = 0.2, w = 220 }) => (
  <div style={{ height: 2, width: w * fadeUp(t, delay, 0.9), backgroundColor: C.gold, margin: "0 auto" }} />
);

export const Title: React.FC<VisualProps> = ({ shot, t, dur }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const out = interpolate(t, [dur - 0.5, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ opacity: out, padding: 80 }}>
        <div style={{ fontFamily: F.ui, fontWeight: 700, letterSpacing: "0.42em", color: C.gold,
          fontSize: v ? 34 : 28, opacity: fadeUp(t, 0.05), marginBottom: 34 }}>{shot.kicker}</div>
        <Rule t={t} />
        <div style={{ fontFamily: F.title, fontWeight: 600, color: C.white, fontSize: v ? 92 : 104, lineHeight: 1.12,
          marginTop: 38, opacity: fadeUp(t, 0.35, 0.8),
          transform: `translateY(${(1 - fadeUp(t, 0.35, 0.8)) * 24}px)`, maxWidth: v ? 900 : 1500 }}>{shot.title}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Stat: React.FC<VisualProps> = ({ shot, media, t }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const m = shot.asset ? media[shot.asset] : undefined;
  const pop = fadeUp(t, 0.15, 0.7);
  // long numbers ("238,799½") shrink to fit: a Cinzel digit is about 0.75 em wide
  const valueSize = Math.min(v ? 300 : 280, Math.floor((v ? 960 : 1700) / (0.75 * Math.max(1, String(shot.value ?? "").length))));
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {m ? <Blurred src={m.src} dark={0.5} drift={fadeUp(t, 0, 6)} /> : null}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ fontFamily: F.title, fontWeight: 800, color: C.gold, fontSize: valueSize, lineHeight: 1, whiteSpace: "nowrap",
          opacity: pop, transform: `scale(${0.9 + 0.1 * pop})`, textShadow: "0 10px 50px rgba(0,0,0,0.6)" }}>{shot.value}</div>
        <div style={{ fontFamily: F.title, fontWeight: 600, color: C.white, fontSize: v ? 64 : 58, letterSpacing: "0.18em",
          marginTop: 18, opacity: fadeUp(t, 0.45) }}>{shot.unit}</div>
        <div style={{ marginTop: 34 }}><Rule t={t} delay={0.55} w={180} /></div>
        <div style={{ fontFamily: F.ui, fontWeight: 500, color: C.dim, fontSize: v ? 36 : 30, marginTop: 30,
          opacity: fadeUp(t, 0.8), maxWidth: v ? 900 : 1300 }}>{shot.sub}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Quote: React.FC<VisualProps> = ({ shot, media, t, dur }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const m = shot.asset ? media[shot.asset] : undefined;
  const words = (shot.text ?? "").split(" ");
  // the words appear across the first ~70% of the read
  const per = Math.min(2.6, Math.max(0.8, dur * 0.45)) / Math.max(words.length, 1);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {m ? <Blurred src={m.src} dark={0.55} drift={fadeUp(t, 0, 6)} /> : null}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: v ? 80 : 200 }}>
        <div style={{ fontFamily: F.title, color: C.gold, fontSize: v ? 220 : 200, lineHeight: 0.6, height: v ? 110 : 100,
          opacity: fadeUp(t, 0, 0.5) }}>&ldquo;</div>
        <div style={{ fontFamily: F.quote, fontStyle: "italic", fontWeight: 500, color: C.white, textAlign: "center",
          fontSize: v ? 76 : (words.length > 14 ? 66 : 80), lineHeight: 1.28, maxWidth: v ? 920 : 1500, textWrap: "balance" } as React.CSSProperties}>
          {words.map((w, i) => (
            <span key={i} style={{ opacity: fadeUp(t, 0.2 + i * per, 0.45) }}>{w} </span>
          ))}
        </div>
        <div style={{ marginTop: 50 }}><Rule t={t} delay={0.6} w={140} /></div>
        <div style={{ fontFamily: F.ui, fontWeight: 700, color: C.gold, letterSpacing: "0.2em", fontSize: v ? 30 : 26,
          marginTop: 28, opacity: fadeUp(t, 0.9), textTransform: "uppercase", textAlign: "center" }}>{shot.speaker}</div>
        {shot.when ? <div style={{ fontFamily: F.ui, fontWeight: 500, color: C.dim, fontSize: v ? 28 : 24, marginTop: 10,
          opacity: fadeUp(t, 1.0), textAlign: "center" }}>{shot.when}</div> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Compare: React.FC<VisualProps> = ({ shot, media, t }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const side = (s: Shot["left"], i: number) => {
    if (!s) return null;
    const m = media[s.asset];
    const a = fadeUp(t, 0.1 + i * 0.5, 0.7);
    return (
      <div key={i} style={{ flex: 1, position: "relative", overflow: "hidden", opacity: a }}>
        {m ? <Img src={staticFile(m.src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
          filter: `${PHOTO_GRADE} brightness(0.42)`, transform: `scale(${1.04 + 0.04 * a})` }} /> : null}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <div style={{ fontFamily: F.ui, fontWeight: 700, letterSpacing: "0.32em", color: C.white, fontSize: v ? 34 : 30 }}>{s.label}</div>
          <div style={{ fontFamily: F.title, fontWeight: 800, color: i === 1 ? C.gold : C.white, fontSize: v ? 130 : 150,
            marginTop: 20, textShadow: "0 8px 40px rgba(0,0,0,0.7)" }}>{s.value}</div>
        </AbsoluteFill>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, flexDirection: v ? "column" : "row" }}>
      {side(shot.left, 0)}
      <div style={{ [v ? "height" : "width"]: 3, backgroundColor: C.gold, opacity: fadeUp(t, 0.4) } as React.CSSProperties} />
      {side(shot.right, 1)}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ map: a route between two places

const PLACES: Record<string, [number, number]> = {
  Rome: [12.4964, 41.9028],
  "Danube frontier": [16.86, 48.11], // Carnuntum, the legionary base where Book 2 was written
  Granua: [18.72, 47.8], // the Hron (Granua) where it meets the Danube
  Hierapolis: [29.1256, 37.9256],
  Nicopolis: [20.7333, 39.0167],
};

// The eastern US frames the pilot's Dayton-Kitty Hawk route; other routes get a box around both places.
const EAST: [[number, number], [number, number]] = [[-90.5, 42.5], [-73.5, 33.2]];
const frameFor = (a: [number, number], b: [number, number]): [[number, number], [number, number]] => {
  const inside = (p: [number, number]) => p[0] >= EAST[0][0] && p[0] <= EAST[1][0] && p[1] <= EAST[0][1] && p[1] >= EAST[1][1];
  if (inside(a) && inside(b)) return EAST;
  const w = Math.max(a[0], b[0]) - Math.min(a[0], b[0]);
  const pad = Math.max(3, w * 0.12);
  return [[Math.min(a[0], b[0]) - pad, Math.max(a[1], b[1]) + pad * 0.6], [Math.max(a[0], b[0]) + pad, Math.min(a[1], b[1]) - pad * 0.6]];
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const STATES = { features: [feature(landTopo as any, (landTopo as any).objects.land)] } as any;

export const MapCard: React.FC<VisualProps> = ({ shot, t, dur }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const a = PLACES[String(shot.from)];
  const b = PLACES[String(shot.to)];
  const proj = geoMercator().fitExtent(
    v ? [[60, 360], [width - 60, height - 420]] : [[260, 120], [width - 260, height - 140]],
    { type: "MultiPoint", coordinates: frameFor(a, b) } as never);
  const path = geoPath(proj);
  const pa = proj(a)!;
  const pb = proj(b)!;
  // a short map shot still lands: the arc reaches its end by 55% of the shot
  const grow = interpolate(t, [0.5, Math.max(1.2, Math.min(dur * 0.55, 3.6))], [0, 1], { ...clamp, easing: ease });
  const mx = (pa[0] + pb[0]) / 2;
  const my = Math.min(pa[1], pb[1]) - (v ? 120 : 160);
  const d = `M ${pa[0]} ${pa[1]} Q ${mx} ${my} ${pb[0]} ${pb[1]}`;
  const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * 1.15;
  const dot = (p: [number, number], name: string, delay: number, right: boolean) => (
    <g opacity={fadeUp(t, delay)}>
      <circle cx={p[0]} cy={p[1]} r={v ? 13 : 11} fill={C.gold} />
      <circle cx={p[0]} cy={p[1]} r={(v ? 13 : 11) + 14 * fadeUp(t, delay, 1.2)} fill="none" stroke={C.gold}
        strokeWidth={2} opacity={1 - fadeUp(t, delay + 0.6, 1)} />
      <text x={p[0] + (right ? 26 : -26)} y={p[1] + 12} textAnchor={right ? "start" : "end"} fill={C.white}
        fontFamily={F.title} fontWeight={600} fontSize={v ? 54 : 46}>{name}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <svg width={width} height={height}>
        <g opacity={0.9 * fadeUp(t, 0, 0.8)}>
          {STATES.features.map((f: unknown, i: number) => (
            <path key={i} d={path(f as never) ?? ""} fill="#1c1a18" stroke="rgba(211,170,100,0.35)" strokeWidth={1.2} />
          ))}
        </g>
        <path d={d} fill="none" stroke={C.gold} strokeWidth={v ? 6 : 5} strokeLinecap="round"
          strokeDasharray={`${len * grow} ${len * 2}`} />
        {dot(pa, String(shot.from), 0.3, false)}
        {dot(pb, String(shot.to), Math.max(1.0, Math.min(dur * 0.55, 3.2)), true)}
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ timeline

export const Timeline: React.FC<VisualProps> = ({ shot, t, dur }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const from = Number(shot.from);
  const to = Number(shot.to);
  const p = interpolate(t, [0.6, Math.max(1.2, dur - 1.0)], [0, 1], { ...clamp, easing: ease });
  const year = Math.round(from + (to - from) * p);
  const x0 = v ? 120 : 260;
  const x1 = width - x0;
  const y = height / 2 + (v ? 120 : 60);
  const labels = shot.labels ?? ["", ""];
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <div style={{ position: "absolute", width: "100%", top: y - (v ? 420 : 330), textAlign: "center",
        fontFamily: F.title, fontWeight: 800, color: C.gold, fontSize: v ? 220 : 200 }}>{year}</div>
      <div style={{ position: "absolute", left: x0, top: y, width: (x1 - x0), height: 3, backgroundColor: "rgba(242,235,221,0.2)" }} />
      <div style={{ position: "absolute", left: x0, top: y, width: (x1 - x0) * p, height: 3, backgroundColor: C.gold }} />
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: i ? x1 - 300 : x0 - 300, width: 600, top: y + 34, textAlign: "center",
          opacity: fadeUp(t, 0.2 + i * 0.3) }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.gold, margin: "-43px auto 22px" }} />
          <div style={{ fontFamily: F.title, fontWeight: 600, color: C.white, fontSize: v ? 50 : 44 }}>{i ? to : from}</div>
          <div style={{ fontFamily: F.ui, fontWeight: 500, color: C.dim, fontSize: v ? 32 : 28, marginTop: 8 }}>{labels[i]}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ lesson, brand, end

export const Lesson: React.FC<VisualProps> = ({ shot, t, dur }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const out = interpolate(t, [dur - 0.45, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ opacity: out, padding: 90 }}>
        <div style={{ fontFamily: F.ui, fontWeight: 700, letterSpacing: "0.42em", color: C.gold, fontSize: v ? 32 : 26,
          opacity: fadeUp(t, 0.05) }}>THE LESSON</div>
        <div style={{ fontFamily: F.title, fontWeight: 600, color: C.white, fontSize: v ? 96 : 100, lineHeight: 1.15,
          marginTop: 40, maxWidth: v ? 920 : 1500, opacity: fadeUp(t, 0.25, 0.9),
          transform: `translateY(${(1 - fadeUp(t, 0.25, 0.9)) * 20}px)` }}>{shot.text}</div>
        <div style={{ marginTop: 46 }}><Rule t={t} delay={0.7} w={200} /></div>
      </div>
    </AbsoluteFill>
  );
};

export const Brand: React.FC<VisualProps> = ({ t, dur }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const out = interpolate(t, [dur - 0.6, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ opacity: out }}>
        <div style={{ fontFamily: F.title, fontWeight: 600, color: C.dim, fontSize: v ? 40 : 34, letterSpacing: "0.5em",
          opacity: fadeUp(t, 0.2, 0.9) }}>THE HISTORY OF</div>
        <div style={{ fontFamily: F.title, fontWeight: 800, color: C.gold, fontSize: v ? 128 : 150, letterSpacing: "0.12em",
          marginTop: 10, opacity: fadeUp(t, 0.5, 1.1), transform: `scale(${0.96 + 0.04 * fadeUp(t, 0.5, 2.5)})` }}>GREATNESS</div>
        <div style={{ marginTop: 26 }}><Rule t={t} delay={1.0} w={v ? 520 : 640} /></div>
      </div>
    </AbsoluteFill>
  );
};

export const End: React.FC<VisualProps> = ({ t }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  // the right half stays calm: YouTube puts its end-screen video and subscribe elements there
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <div style={{ position: "absolute", left: v ? 0 : 150, top: v ? 380 : 0, width: v ? width : 760, height: v ? 600 : height,
        display: "flex", flexDirection: "column", justifyContent: "center", alignItems: v ? "center" : "flex-start",
        textAlign: v ? "center" : "left" }}>
        <div style={{ fontFamily: F.title, fontWeight: 600, color: C.dim, fontSize: 32, letterSpacing: "0.45em",
          opacity: fadeUp(t, 0.2) }}>THE HISTORY OF</div>
        <div style={{ fontFamily: F.title, fontWeight: 800, color: C.gold, fontSize: 96, letterSpacing: "0.1em",
          opacity: fadeUp(t, 0.4) }}>GREATNESS</div>
        <div style={{ height: 2, width: 300 * fadeUp(t, 0.8, 1), backgroundColor: C.gold, margin: "26px 0" }} />
        <div style={{ fontFamily: F.ui, fontWeight: 500, color: C.white, fontSize: 36, lineHeight: 1.4, maxWidth: 680,
          opacity: fadeUp(t, 1.1) }}>Real stories of people who built something nobody believed in.</div>
      </div>
    </AbsoluteFill>
  );
};

export const VISUALS: Record<string, React.FC<VisualProps>> = {
  photo: Photo, film: Film, title: Title, stat: Stat, quote: Quote, compare: Compare, map: MapCard,
  timeline: Timeline, lesson: Lesson, brand: Brand, end: End,
};

// ------------------------------------------------------------------ The Greatness Code: typography and questions

/** A line of animated typography: a small kicker over one large line in Roman capitals. */
export const Words: React.FC<VisualProps> = ({ shot, t, dur }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const out = interpolate(t, [dur - 0.4, dur], [1, 0], clamp);
  const words = String(shot.text ?? "").split(" ");
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, #241c14 0%, ${C.bg} 70%)`,
      alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ opacity: out, padding: v ? 70 : 140, maxWidth: v ? 980 : 1600 }}>
        {shot.kicker ? <div style={{ fontFamily: F.ui, fontWeight: 700, letterSpacing: "0.38em", color: C.gold,
          fontSize: v ? 30 : 26, opacity: fadeUp(t, 0.05) }}>{shot.kicker}</div> : null}
        <div style={{ fontFamily: F.title, color: C.white, fontSize: v ? 112 : 110, lineHeight: 1.12, marginTop: v ? 44 : 36,
          textTransform: "uppercase", textWrap: "balance" } as React.CSSProperties}>
          {words.map((w, i) => (
            <span key={i} style={{ display: "inline-block", marginRight: "0.28em", opacity: fadeUp(t, 0.12 + i * 0.09, 0.5),
              transform: `translateY(${(1 - fadeUp(t, 0.12 + i * 0.09, 0.5)) * 26}px)`,
              color: i === words.length - 1 ? C.gold : C.white }}>{w}</span>
          ))}
        </div>
        <div style={{ marginTop: v ? 54 : 44 }}><Rule t={t} delay={0.45} w={v ? 260 : 220} /></div>
      </div>
    </AbsoluteFill>
  );
};

/** Numbered questions; shot.n of them are shown (the script steps n up on the spoken words). */
export const Questions: React.FC<VisualProps> = ({ shot, t }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const items = shot.items ?? [];
  const n = shot.n ?? items.length;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, #221a12 0%, ${C.bg} 72%)`,
      justifyContent: "center", padding: v ? "0 80px" : "0 260px" }}>
      <div style={{ fontFamily: F.ui, fontWeight: 700, letterSpacing: "0.38em", color: C.gold, fontSize: v ? 30 : 26 }}>
        BEFORE YOU REACT</div>
      <div style={{ marginTop: v ? 60 : 44 }}>
        {items.map((q, i) => {
          const shown = i < n;
          const isNew = i === n - 1;
          const o = shown ? (isNew ? fadeUp(t, 0.05, 0.45) : 1) : 0.16;
          return (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: v ? 34 : 30, marginBottom: v ? 54 : 34,
              opacity: o, transform: `translateX(${isNew ? (1 - fadeUp(t, 0.05, 0.45)) * 30 : 0}px)` }}>
              <div style={{ fontFamily: F.title, color: C.gold, fontSize: v ? 96 : 80, lineHeight: 1, minWidth: v ? 70 : 60 }}>{i + 1}</div>
              <div style={{ fontFamily: F.quote, fontWeight: 600, color: shown ? C.white : C.dim, fontSize: v ? 66 : 58,
                lineHeight: 1.18 }}>{q}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

VISUALS.words = Words;
VISUALS.questions = Questions;
