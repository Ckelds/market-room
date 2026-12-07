import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { C, Caption, F, Media, Scene, Shot } from "./theme";
import { Grain, Vignette } from "./Grade";
import { VISUALS } from "./Visuals";

export type GreatnessProps = {
  fps: number;
  durationInFrames: number;
  audio: string;
  title: string;
  person: string;
  scenes: Scene[];
  captions: Caption[];
  media: Record<string, Media>;
  chapters: { title: string; start: number }[];
};

const XF = 0.5; // crossfade between shots, seconds
const TEXT_CARDS = new Set(["title", "quote", "lesson", "brand", "end", "stat", "timeline", "compare", "words", "questions"]);

type Placed = { shot: Shot; start: number; end: number; key: string; afterText?: boolean; cut?: boolean };
const HOOK = 3.5; // a Short opens with its first card already fully up: a scroller's first frame must not be empty

const place = (scenes: Scene[]): Placed[] => {
  const out: Placed[] = [];
  scenes.forEach((sc, i) => {
    const n = sc.shots.length;
    sc.shots.forEach((shot, k) => {
      const len = (sc.end - sc.start) / n;
      out.push({ shot, start: shot.start ?? sc.start + k * len, end: shot.end ?? sc.start + (k + 1) * len, key: `${i}-${k}` });
    });
  });
  // the first shot covers frame 0 (the voice starts a beat later): no empty frames before the first picture
  if (out.length) out[0].start = 0;
  // camera moves rotate through the photos (the script can pin one with "move"), so no two neighbours move alike
  const MOVES = ["in", "left", "out", "up", "right", "in", "down", "out"] as const;
  let m = 0;
  out.forEach((p) => { if (p.shot.type === "photo" && !p.shot.move) { p.shot = { ...p.shot, move: MOVES[m % MOVES.length], autoMove: true }; } if (p.shot.type === "photo") m++; });
  out.forEach((p, i) => { p.afterText = i > 0 && TEXT_CARDS.has(p.shot.type) && TEXT_CARDS.has(out[i - 1].shot.type); });
  // two shots of the same photo: a hard cut (a crossfade between two framings of one photo ghosts a double face)
  out.forEach((p, i) => { p.cut = i > 0 && p.shot.type === "photo" && !!p.shot.asset && out[i - 1].shot.asset === p.shot.asset; });
  return out;
};

const SourceLabel: React.FC<{ text: string; t: number; dur: number; ai?: boolean }> = ({ text, t, dur, ai }) => {
  const { width, height } = useVideoConfig();
  const v = width < height;
  const o = Math.min(
    interpolate(t, [0.25, 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [dur - 0.3, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  return (
    <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: v ? 520 : 250, opacity: o,
      background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0) 100%)" }} />
    <div style={{ position: "absolute", left: v ? 60 : 64, right: v ? 60 : undefined, top: v ? 290 : 50, opacity: o,
      display: "flex", alignItems: "center", gap: 16, maxWidth: v ? undefined : 1100 }}>
      {ai ? <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: v ? 24 : 22, letterSpacing: "0.12em", color: C.bg,
        backgroundColor: C.gold, padding: "6px 12px", borderRadius: 6, flexShrink: 0 }}>AI</div>
        : <div style={{ width: 34, height: 2, backgroundColor: C.gold, flexShrink: 0 }} />}
      <div style={{ fontFamily: F.ui, fontWeight: 500, color: C.white, fontSize: v ? 34 : 31,
        letterSpacing: "0.02em", textShadow: "0 1px 2px rgba(0,0,0,0.95), 0 2px 14px rgba(0,0,0,0.9)", lineHeight: 1.3 }}>{text}</div>
    </div>
    </>
  );
};

const ShotView: React.FC<{ p: Placed; media: Record<string, Media>; fps: number }> = ({ p, media, fps }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const off = width < height && p.start === 0 ? HOOK : 0;
  const t = frame / fps + off;
  const dur = p.end - p.start + off;
  const V = VISUALS[p.shot.type];
  const fadeIn = interpolate(frame / fps, [0, XF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const m = p.shot.asset ? media[p.shot.asset] : undefined;
  const showLabel = m && (p.shot.type === "photo" || p.shot.type === "film");
  if (p.afterText) {
    // two text cards in a row: cover the old one quickly, then bring the new text up (a crossfade overlaps the text)
    const cover = interpolate(t, [0, 0.18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const show = interpolate(t, [0.22, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ backgroundColor: C.bg, opacity: cover }}>
        <AbsoluteFill style={{ opacity: show }}>{V ? <V shot={p.shot} media={media} t={t} dur={dur + XF} /> : null}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity: p.start === 0 || p.cut ? 1 : fadeIn }}>
      {V ? <V shot={p.shot} media={media} t={t} dur={dur + XF} /> : null}
      {showLabel ? <SourceLabel text={m!.label} t={t} dur={dur + XF} ai={!!m!.ai} /> : null}
    </AbsoluteFill>
  );
};

const Captions: React.FC<{ captions: Caption[]; hide: (t: number) => boolean }> = ({ captions, hide }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const v = width < height;
  const t = frame / fps;
  const cap = captions.find((c) => t >= c.start - 0.05 && t < c.end + 0.25);
  if (!cap || hide(t)) return null;
  const o = interpolate(t, [cap.start - 0.05, cap.start + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
    {v ? null : <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 230, opacity: o * 0.9,
      background: "linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 100%)" }} />}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: v ? 560 : 92, display: "flex", justifyContent: "center",
      opacity: o, padding: v ? "0 70px" : "0 220px" }}>
      <div style={{ textAlign: "center", fontFamily: F.ui, fontWeight: 700, fontSize: v ? 78 : 50, lineHeight: 1.2,
        ...(v ? { backgroundColor: "rgba(10,10,12,0.62)", borderRadius: 18, padding: "10px 26px" } : {}),
        color: C.white, textShadow: "0 3px 3px rgba(0,0,0,0.95), 0 0 22px rgba(0,0,0,0.9)",
        WebkitTextStroke: v ? "2px rgba(0,0,0,0.85)" : undefined, paintOrder: "stroke fill" }}>
        {cap.words.map((w, i) => {
          const said = t >= w.start - 0.03;
          return (
            <span key={i} style={{ color: w.key ? C.gold : C.white, opacity: said ? 1 : 0.5 }}>
              {w.text}{i < cap.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
    </>
  );
};

export const Greatness: React.FC<GreatnessProps> = (props) => {
  const { fps } = useVideoConfig();
  const placed = place(props.scenes);
  const textCardAt = (t: number) => {
    const cur = placed.find((p) => t >= p.start && t < p.end);
    return !!cur && TEXT_CARDS.has(cur.shot.type);
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      {placed.map((p) => {
        const from = Math.round(p.start * fps);
        const len = Math.max(1, Math.round((p.end - p.start + XF) * fps));
        return (
          <Sequence key={p.key} from={from} durationInFrames={len} premountFor={fps}>
            <ShotView p={p} media={props.media} fps={fps} />
          </Sequence>
        );
      })}
      <Vignette />
      <Grain />
      <Captions captions={props.captions} hide={textCardAt} />
      {props.audio ? <Audio src={staticFile(props.audio)} /> : null}
    </AbsoluteFill>
  );
};
