// Phase 0 host test: the owner's host images as camera shots (two-shot, singles), our own graphics on DEMO data,
// captions from the measured word times, a speaking waveform from the audio envelope and an ON AIR lamp.
// The photos do not lip-sync: the speaking host is shown by the shot, the name tag and the waveform.
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Logo, OnAir, Wordmark } from "../brand";
import { C, FONT } from "../theme";

export type Word = { text: string; start: number; end: number };
export type Line = { speaker: "nolan" | "maya"; text: string; start: number; end: number; words: Word[] };
export type HostTestProps = {
  job: string;
  duration: number;
  lines: Line[];
  env: number[];
  demo: {
    label: string;
    index: { name: string; change_pct: number; path: number[] };
    sectors: [string, number][];
  };
};

const HOSTS = {
  nolan: { name: "Nolan Reed", role: "Anchor", file: "01_Nolan_Reed_Master_Portrait.png", w: 1024, h: 1536, fx: 0.5, fy: 0.27 },
  maya: { name: "Maya Chen", role: "Analyst", file: "02_Maya_Chen_Master_Portrait.png", w: 1024, h: 1536, fx: 0.57, fy: 0.29 },
};
const TWO = { file: "03_Studio_Two_Shot.png", w: 1672, h: 941 };
const UP = C.up;
const DOWN = C.down;
const FADE = 8; // frames of cross-dissolve between shots

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (t: number) => Easing.bezier(0.33, 0, 0.2, 1)(clamp01(t));

// ------------------------------------------------------------------ building blocks

/** A photo filling a box (cover), slowly pushing in toward a focus point. */
const Photo: React.FC<{ job: string; file: string; w: number; h: number; boxW: number; boxH: number; fx: number; fy: number; zoom: number }> = ({ job, file, w, h, boxW, boxH, fx, fy, zoom }) => {
  const s = Math.max(boxW / w, boxH / h) * zoom;
  const dw = w * s;
  const dh = h * s;
  const left = Math.min(0, Math.max(boxW - dw, boxW / 2 - fx * dw));
  const top = Math.min(0, Math.max(boxH - dh, boxH * 0.38 - fy * dh));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Img src={staticFile(`jobs/${job}/${file}`)} style={{ position: "absolute", left, top, width: dw, height: dh }} />
    </div>
  );
};

const Bars: React.FC<{ env: number[]; frame: number; active: boolean; color: string; scale?: number }> = ({ env, frame, active, color, scale = 1 }) => {
  const n = 9;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 * scale, height: 34 * scale }}>
      {Array.from({ length: n }).map((_, i) => {
        const k = Math.abs(i - (n - 1) / 2);
        const v = active ? env[Math.max(0, frame - Math.round(k * 1.5))] ?? 0 : 0;
        const h = 4 + v * (30 - k * 4.5);
        return <div key={i} style={{ width: 5 * scale, height: Math.max(4, h) * scale, borderRadius: 3, background: color, opacity: active ? 1 : 0.35 }} />;
      })}
    </div>
  );
};

const NameTag: React.FC<{ host: "nolan" | "maya"; env: number[]; frame: number; speaking: boolean; scale?: number; reveal: number }> = ({ host, env, frame, speaking, scale = 1, reveal }) => {
  const h = HOSTS[host];
  const accent = host === "nolan" ? C.teal : C.amber;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 22 * scale,
        padding: `${14 * scale}px ${22 * scale}px`,
        background: "rgba(8,13,24,0.88)",
        borderLeft: `${7 * scale}px solid ${accent}`,
        borderRadius: 10 * scale,
        opacity: reveal,
        transform: `translateY(${(1 - reveal) * 20}px)`,
      }}
    >
      <div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30 * scale, letterSpacing: 2 * scale, color: C.white }}>{h.name.toUpperCase()}</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 18 * scale, color: C.muted, marginTop: 4 * scale }}>
          {h.role} · AI-generated virtual host
        </div>
      </div>
      <Bars env={env} frame={frame} active={speaking} color={accent} scale={scale} />
    </div>
  );
};

export const DemoPill: React.FC<{ label: string; scale?: number }> = ({ label, scale = 1 }) => (
  <div
    style={{
      display: "inline-block",
      padding: `${8 * scale}px ${16 * scale}px`,
      borderRadius: 8 * scale,
      background: C.amber,
      color: C.navy,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 22 * scale,
      letterSpacing: 2 * scale,
    }}
  >
    {label}
  </div>
);

/** Caption: the current group of up to five words, the spoken word in the host's colour. */
function captionAt(lines: Line[], t: number) {
  for (const ln of lines) {
    if (t < ln.start - 0.05 || t > ln.end + 0.25) continue;
    const groups: Word[][] = [];
    let cur: Word[] = [];
    for (const w of ln.words) {
      cur.push(w);
      if (cur.length >= 5 || /[.?!,]$/.test(w.text)) {
        groups.push(cur);
        cur = [];
      }
    }
    if (cur.length) groups.push(cur);
    let g = groups[0];
    for (const gg of groups) if (t >= gg[0].start - 0.05) g = gg;
    return { line: ln, words: g };
  }
  return null;
}

export const Caption: React.FC<{ lines: Line[]; t: number; size: number }> = ({ lines, t, size }) => {
  const c = captionAt(lines, t);
  if (!c) return null;
  const accent = c.line.speaker === "nolan" ? C.teal : C.amber;
  let now = -1;
  c.words.forEach((w, i) => {
    if (t >= w.start) now = i;
  });
  return (
    <div style={{ display: "inline-block", padding: `${size * 0.28}px ${size * 0.6}px`, background: "rgba(8,13,24,0.86)", borderRadius: size * 0.3 }}>
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, color: C.white }}>
        {c.words.map((w, i) => (
          <span key={i} style={{ color: i === now ? accent : C.white }}>
            {w.text}
            {i < c.words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </div>
  );
};

// ------------------------------------------------------------------ graphics (DEMO data only)

export const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      position: "absolute",
      background: "linear-gradient(160deg, #13203A 0%, #0C1422 70%)",
      border: "2px solid #22324F",
      borderRadius: 24,
      padding: 48,
      boxSizing: "border-box",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

const Title: React.FC<{ kicker: string; title: string; size?: number }> = ({ kicker, title, size = 1 }) => (
  <>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22 * size, letterSpacing: 4 * size, color: C.teal }}>{kicker}</div>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52 * size, color: C.white, marginTop: 10 * size, lineHeight: 1.12 }}>{title}</div>
  </>
);

export const Disclaimer: React.FC<{ label: string; p: number; size?: number }> = ({ label, p, size = 1 }) => (
  <>
    <Title kicker="STUDIO TEST" title="Everything here is demo data" size={size} />
    <div style={{ marginTop: 34 * size, opacity: ease(p * 3) }}>
      <DemoPill label={label} scale={size * 1.3} />
    </div>
    <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 30 * size, color: C.muted, marginTop: 34 * size, lineHeight: 1.45, opacity: ease(p * 3 - 0.5) }}>
      The index, the sectors and every number in this clip are made up to test the studio.
    </div>
    <div style={{ marginTop: 30 * size }}>
      {["Real episodes: every number from licensed market data", "Each number with its source and an “as of” time", "No advice, no price targets"].map((r, i) => (
        <div key={r} style={{ display: "flex", gap: 14 * size, alignItems: "center", fontFamily: FONT, fontWeight: 500, fontSize: 26 * size, color: C.white, marginTop: 14 * size, opacity: ease(p * 3 - 0.8 - i * 0.3) }}>
          <span style={{ color: C.teal, fontWeight: 700 }}>✓</span>
          {r}
        </div>
      ))}
    </div>
  </>
);

export const IndexChart: React.FC<{ d: HostTestProps["demo"]; p: number; reveal: number; w: number; h: number; size?: number }> = ({ d, p, reveal, w, h, size = 1 }) => {
  const pts = d.index.path;
  const lo = Math.min(...pts) - 0.2;
  const hi = Math.max(...pts) + 0.2;
  const cw = w;
  const ch = h;
  const k = ease(p * 1.6);
  const n = Math.max(2, Math.ceil(k * (pts.length - 1)) + 1);
  const xy = pts.map((v, i) => [(i / (pts.length - 1)) * cw, ch - ((v - lo) / (hi - lo)) * ch] as const);
  const shown = xy.slice(0, n);
  const last = shown[shown.length - 1];
  const pct = d.index.change_pct * reveal;
  return (
    <>
      <Title kicker="DEMO · NOT REAL DATA" title={d.index.name} size={size} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 * size, marginTop: 18 * size }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 96 * size, color: reveal > 0 ? UP : "#3A4A66" }}>
          ▲ +{pct.toFixed(1)}%
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 26 * size, color: C.muted }}>at the close (illustrative)</div>
      </div>
      <svg width={cw} height={ch + 20} style={{ marginTop: 26 * size, overflow: "visible" }}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={cw} y1={ch * g} y2={ch * g} stroke={C.white} strokeOpacity={0.08} />
        ))}
        <line x1={0} x2={cw} y1={xy[0][1]} y2={xy[0][1]} stroke={C.muted} strokeDasharray="6 8" strokeOpacity={0.5} />
        <polyline points={shown.map((q) => q.join(",")).join(" ")} fill="none" stroke={C.teal} strokeWidth={6 * size} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={last[0]} cy={last[1]} r={10 * size} fill={C.teal} />
      </svg>
    </>
  );
};

export const Sectors: React.FC<{ d: HostTestProps["demo"]; p: number; reveal: number; w: number; size?: number }> = ({ d, p, reveal, w, size = 1 }) => {
  const max = Math.max(...d.sectors.map((s) => Math.abs(s[1])));
  const up = d.sectors.filter((s) => s[1] > 0).length;
  const mid = w * 0.42;
  return (
    <>
      <Title kicker="DEMO · NOT REAL DATA" title={`${reveal > 0 ? up : "?"} of ${d.sectors.length} demo sectors higher`} size={size} />
      <div style={{ marginTop: 30 * size }}>
        {d.sectors.map(([name, v], i) => {
          const g = ease(p * 2.2 - i * 0.07);
          const bw = (Math.abs(v) / max) * (w - mid - 120 * size) * g;
          const col = v >= 0 ? UP : DOWN;
          return (
            <div key={name} style={{ position: "relative", height: 42 * size, display: "flex", alignItems: "center" }}>
              <div style={{ width: mid - 20 * size, textAlign: "right", fontFamily: FONT, fontWeight: 500, fontSize: 24 * size, color: C.muted }}>
                Sector {name}
              </div>
              <div style={{ position: "absolute", left: mid, top: 8 * size, height: 30 * size, width: bw, background: col, borderRadius: 4, opacity: 0.9 }} />
              <div style={{ position: "absolute", left: mid + bw + 12 * size, fontFamily: FONT, fontWeight: 700, fontSize: 24 * size, color: col, opacity: g }}>
                {v >= 0 ? "▲ +" : "▼ −"}
                {Math.abs(v).toFixed(1)}%
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export const TitleCard: React.FC<{ size?: number }> = ({ size = 1 }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 * size }}>
    <Logo size={110 * size} />
    <Wordmark size={46 * size} />
    <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 28 * size, color: C.muted }}>Two voices. One market. Every trading day.</div>
  </div>
);

// ------------------------------------------------------------------ shots

type Shot = { from: number; to: number; kind: "two" | "single"; host?: "nolan" | "maya"; panel?: "title" | "disclaimer" | "index" | "sectors" | "outro"; line?: Line };

function shotsFor(lines: Line[], duration: number): Shot[] {
  const at = (i: number) => (i === 0 ? 0 : lines[i].start - 0.18);
  return [
    { from: 0, to: at(1), kind: "two", host: "nolan", panel: "title", line: lines[0] },
    { from: at(1), to: at(2), kind: "single", host: "maya", panel: "disclaimer", line: lines[1] },
    { from: at(2), to: at(3), kind: "single", host: "nolan", panel: "index", line: lines[2] },
    { from: at(3), to: lines[3].end + 0.1, kind: "single", host: "maya", panel: "sectors", line: lines[3] },
    { from: lines[3].end + 0.1, to: duration + 1, kind: "two", panel: "outro" },
  ];
}

function wordTime(line: Line | undefined, re: RegExp): number {
  const w = line?.words.find((x) => re.test(x.text));
  return w ? w.start : line ? line.start : 0;
}

function speakerAt(lines: Line[], t: number): "nolan" | "maya" | null {
  for (const ln of lines) if (t >= ln.start - 0.05 && t <= ln.end + 0.05) return ln.speaker;
  return null;
}

function Graphic({ shot, props, t, w, h, size }: { shot: Shot; props: HostTestProps; t: number; w: number; h: number; size: number }) {
  const p = (t - shot.from) / Math.max(0.5, shot.to - shot.from);
  if (shot.panel === "disclaimer") return <Disclaimer label={props.demo.label} p={p} size={size} />;
  if (shot.panel === "index") {
    const reveal = ease((t - wordTime(shot.line, /1\.2/)) / 0.6);
    return <IndexChart d={props.demo} p={p} reveal={reveal} w={w} h={h * 0.42} size={size} />;
  }
  if (shot.panel === "sectors") {
    const reveal = t >= wordTime(shot.line, /^Eight/i) ? 1 : 0;
    return <Sectors d={props.demo} p={p} reveal={reveal} w={w} size={size} />;
  }
  return null;
}

// ------------------------------------------------------------------ 16:9

export const HostTest: React.FC<HostTestProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const shots = shotsFor(props.lines, props.duration);
  const speaker = speakerAt(props.lines, t);
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Audio src={staticFile(`jobs/${props.job}/voice.wav`)} />
      {shots.map((s, i) => {
        const f0 = Math.round(s.from * fps);
        const f1 = Math.round(s.to * fps) + (i < shots.length - 1 ? FADE : 0);
        if (frame < f0 || frame >= f1) return null;
        const fade = i === 0 ? 1 : interpolate(frame, [f0, f0 + FADE], [0, 1], { extrapolateRight: "clamp" });
        const p = (t - s.from) / Math.max(0.5, s.to - s.from);
        if (s.kind === "two") {
          const outro = s.panel === "outro";
          const zoom = outro ? interpolate(p, [0, 1], [1.12, 1.0]) : interpolate(p, [0, 1], [1.0, 1.1]);
          return (
            <AbsoluteFill key={i} style={{ opacity: fade }}>
              <Photo job={props.job} file={TWO.file} w={TWO.w} h={TWO.h} boxW={W} boxH={H} fx={outro ? 0.5 : 0.4} fy={0.4} zoom={zoom} />
              {outro && (
                <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(12,20,34,0.92) 0%, rgba(12,20,34,0.55) 40%, rgba(12,20,34,0) 70%)" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, display: "flex", justifyContent: "center", opacity: ease(p * 3) }}>
                    <TitleCard size={0.9} />
                  </div>
                </AbsoluteFill>
              )}
              {!outro && (
                <div style={{ position: "absolute", left: 70, bottom: 170 }}>
                  <NameTag host="nolan" env={props.env} frame={frame} speaking={speaker === "nolan"} reveal={ease((t - 0.8) / 0.4)} />
                </div>
              )}
            </AbsoluteFill>
          );
        }
        const host = s.host!;
        const photoLeft = host === "nolan";
        const pw = 760;
        const gw = W - pw;
        return (
          <AbsoluteFill key={i} style={{ opacity: fade }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: photoLeft ? 0 : gw, width: pw, overflow: "hidden" }}>
              <Photo job={props.job} file={HOSTS[host].file} w={HOSTS[host].w} h={HOSTS[host].h} boxW={pw} boxH={H} fx={HOSTS[host].fx} fy={HOSTS[host].fy} zoom={interpolate(p, [0, 1], [1.02, 1.09])} />
              <div style={{ position: "absolute", left: 30, right: 30, bottom: 170 }}>
                <NameTag host={host} env={props.env} frame={frame} speaking={speaker === host} reveal={ease(((t - s.from) * fps - 4) / 10)} scale={0.9} />
              </div>
            </div>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: photoLeft ? pw : 0, width: gw, background: C.navy }}>
              <Panel style={{ left: 60, right: 60, top: 120, bottom: 190 }}>
                <Graphic shot={s} props={props} t={t} w={gw - 120 - 96} h={H - 310 - 96} size={1} />
              </Panel>
            </div>
          </AbsoluteFill>
        );
      })}
      {/* chrome */}
      <div style={{ position: "absolute", left: 48, top: 40, display: "flex", alignItems: "center", gap: 18 }}>
        <Logo size={48} />
        <DemoPill label={props.demo.label} />
      </div>
      <div style={{ position: "absolute", right: 48, top: 40 }}>
        <OnAir on pulse={0.5 + 0.5 * Math.sin(t * 4)} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
        <Caption lines={props.lines} t={t} size={40} />
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 18, fontFamily: FONT, fontWeight: 500, fontSize: 18, color: C.muted, opacity: 0.85 }}>
        Fictional AI-generated hosts · demo data
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 9:16

export const HostTestVertical: React.FC<HostTestProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const shots = shotsFor(props.lines, props.duration);
  const speaker = speakerAt(props.lines, t);
  const photoTop = 900;
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Audio src={staticFile(`jobs/${props.job}/voice.wav`)} />
      {shots.map((s, i) => {
        const f0 = Math.round(s.from * fps);
        const f1 = Math.round(s.to * fps) + (i < shots.length - 1 ? FADE : 0);
        if (frame < f0 || frame >= f1) return null;
        const fade = i === 0 ? 1 : interpolate(frame, [f0, f0 + FADE], [0, 1], { extrapolateRight: "clamp" });
        const p = (t - s.from) / Math.max(0.5, s.to - s.from);
        const host = s.host;
        return (
          <AbsoluteFill key={i} style={{ opacity: fade }}>
            {/* lower part: the camera */}
            <div style={{ position: "absolute", left: 0, right: 0, top: photoTop, bottom: 0, overflow: "hidden" }}>
              {host ? (
                <Photo job={props.job} file={HOSTS[host].file} w={HOSTS[host].w} h={HOSTS[host].h} boxW={W} boxH={H - photoTop} fx={HOSTS[host].fx} fy={HOSTS[host].fy} zoom={interpolate(p, [0, 1], [1.0, 1.07])} />
              ) : (
                <Photo job={props.job} file={TWO.file} w={TWO.w} h={TWO.h} boxW={W} boxH={H - photoTop} fx={0.5} fy={0.4} zoom={interpolate(p, [0, 1], [1.08, 1.0])} />
              )}
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(180deg, #0C1422 0%, rgba(12,20,34,0) 100%)" }} />
              {host && (
                <div style={{ position: "absolute", left: 40, top: 40 }}>
                  <NameTag host={host} env={props.env} frame={frame} speaking={speaker === host} reveal={ease(((t - s.from) * fps - 4) / 10)} scale={0.95} />
                </div>
              )}
            </div>
            {/* upper part: our graphics */}
            {s.panel === "title" || s.panel === "outro" ? (
              <div style={{ position: "absolute", left: 0, right: 0, top: 280, display: "flex", justifyContent: "center", opacity: ease(p * 4) }}>
                <TitleCard size={1.05} />
              </div>
            ) : (
              <Panel style={{ left: 40, right: 40, top: 230, height: 540, padding: 32 }}>
                <Graphic shot={s} props={props} t={t} w={W - 80 - 64} h={470} size={s.panel === "sectors" ? 0.84 : s.panel === "disclaimer" ? 0.78 : 0.9} />
              </Panel>
            )}
          </AbsoluteFill>
        );
      })}
      <div style={{ position: "absolute", left: 40, right: 40, top: 110, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <DemoPill label={props.demo.label} scale={1.1} />
        <OnAir on pulse={0.5 + 0.5 * Math.sin(t * 4)} scale={0.95} />
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 792, display: "flex", justifyContent: "center", textAlign: "center" }}>
        <Caption lines={props.lines} t={t} size={52} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 180, fontFamily: FONT, fontWeight: 500, fontSize: 22, color: C.muted }}>
        Fictional AI-generated hosts · demo data
      </div>
    </AbsoluteFill>
  );
};
