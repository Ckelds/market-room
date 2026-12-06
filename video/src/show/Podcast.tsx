// Phase 1 proof of concept: the rigged hosts in the studio, driven by the behaviour engine, with a camera planner
// (wide, medium, close-up, reaction cut-aways, split screen, host beside a chart) and our own DEMO graphics.
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Logo, OnAir } from "../brand";
import { C, FONT } from "../theme";
import { type HostId, type Line, poseAt } from "./behavior";
import { Caption, DemoPill, Disclaimer, ease, IndexChart, Panel, Sectors, TitleCard } from "./HostTest";
import { type Cam, Scene } from "./Scene";

export type PodcastProps = {
  job: string;
  duration: number;
  lines: Line[];
  env: Record<HostId, number[]>;
  demo: { label: string; index: { name: string; change_pct: number; path: number[] }; sectors: [string, number][] };
};

const HEADS: Record<HostId, [number, number]> = { nolan: [615, 336], maya: [1285, 336] };
const SIDE: Record<HostId, 1 | -1> = { nolan: 1, maya: -1 };
const other = (h: HostId): HostId => (h === "nolan" ? "maya" : "nolan");
const FADE = 6;

type Shot = { from: number; to: number; line: Line; idx: number };
type View = { host: HostId | "both"; kind: "wide" | "medium" | "close" | "chart" | "split" | "tall" };

function shots(lines: Line[], duration: number): Shot[] {
  return lines.map((l, i) => ({ from: i === 0 ? 0 : l.start - 0.12, to: i + 1 < lines.length ? lines[i + 1].start - 0.12 : duration + 1, line: l, idx: i }));
}

/** Who the camera shows during a line: the speaker, except for a short reaction cut-away to the listener. */
function subjectAt(sh: Shot, t: number): HostId {
  const l = sh.line;
  const d = l.end - l.start;
  if (["agree", "nod", "skeptical"].includes(l.react) && d > 4.5) {
    const a = l.start + d * 0.55;
    if (t >= a && t < a + Math.min(1.8, d * 0.28)) return other(l.speaker);
  }
  return l.speaker;
}

function camFor(view: View, p: number): Cam {
  const drift = 1 + 0.03 * p;
  if (view.host === "both" || view.kind === "wide") return { cx: 960, cy: 545, z: 1.0 * drift };
  const [hx, hy] = HEADS[view.host];
  const sd = SIDE[view.host];
  switch (view.kind) {
    case "close":
      return { cx: hx + sd * 70, cy: hy + 50, z: 2.8 * drift };
    case "chart":
    case "split":
      return { cx: hx + sd * 30, cy: hy + 110, z: 1.55 * drift };
    case "tall":
      return { cx: hx + sd * 20, cy: hy + 150, z: 1.6 * drift };
    default:
      return { cx: hx + sd * 150, cy: hy + 95, z: 1.85 * drift };
  }
}

function useStage(props: PodcastProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const nolan = poseAt(props.lines, props.env.nolan, "nolan", t, fps);
  const maya = poseAt(props.lines, props.env.maya, "maya", t, fps);
  return { frame, fps, t, nolan, maya };
}

function Viewport({ x, y, w, h, cam, st, id }: { x: number; y: number; w: number; h: number; cam: Cam; st: ReturnType<typeof useStage>; id: string }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}>
      <Scene id={id} w={w} h={h} cam={cam} nolan={st.nolan} maya={st.maya} />
    </div>
  );
}

const NameTag: React.FC<{ host: HostId; reveal: number; scale?: number }> = ({ host, reveal, scale = 1 }) => (
  <div style={{ padding: `${12 * scale}px ${20 * scale}px`, background: "rgba(8,13,24,0.88)", borderLeft: `${7 * scale}px solid ${host === "nolan" ? C.teal : C.amber}`, borderRadius: 10 * scale, opacity: reveal, transform: `translateY(${(1 - reveal) * 16}px)` }}>
    <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30 * scale, letterSpacing: 2 * scale, color: C.white }}>{host === "nolan" ? "NOLAN REED" : "MAYA CHEN"}</div>
    <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 18 * scale, color: C.muted, marginTop: 3 * scale }}>{host === "nolan" ? "Anchor" : "Analyst"} · fictional AI-generated host</div>
  </div>
);

function Graphic({ sh, props, t, w, h, size }: { sh: Shot; props: PodcastProps; t: number; w: number; h: number; size: number }) {
  const p = (t - sh.from) / Math.max(0.5, sh.to - sh.from);
  const wordT = (re: RegExp) => sh.line.words.find((x) => re.test(x.text))?.start ?? sh.line.start;
  if (sh.line.shot === "chart:index") return <IndexChart d={props.demo} p={p} reveal={ease((t - wordT(/1\.2/)) / 0.6)} w={w} h={h * 0.42} size={size} />;
  if (sh.line.shot === "chart:sectors") return <Sectors d={props.demo} p={p} reveal={t >= wordT(/^Eight/i) ? 1 : 0} w={w} size={size} />;
  return null;
}

function Chrome({ props, t, vertical }: { props: PodcastProps; t: number; vertical?: boolean }) {
  if (vertical)
    return (
      <>
        <div style={{ position: "absolute", left: 40, right: 40, top: 100, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <DemoPill label={props.demo.label} scale={1.1} />
          <OnAir on pulse={0.5 + 0.5 * Math.sin(t * 4)} scale={0.95} />
        </div>
        <div style={{ position: "absolute", left: 40, top: 168, fontFamily: FONT, fontWeight: 500, fontSize: 22, color: C.muted }}>Fictional AI-generated hosts · demo data</div>
      </>
    );
  return (
    <>
      <div style={{ position: "absolute", left: 44, top: 36, display: "flex", alignItems: "center", gap: 16 }}>
        <Logo size={46} />
        <DemoPill label={props.demo.label} />
      </div>
      <div style={{ position: "absolute", right: 44, top: 36 }}>
        <OnAir on pulse={0.5 + 0.5 * Math.sin(t * 4)} />
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 16, fontFamily: FONT, fontWeight: 500, fontSize: 18, color: C.muted }}>Fictional AI-generated hosts · demo data</div>
    </>
  );
}

// ------------------------------------------------------------------ 16:9

export const Podcast: React.FC<PodcastProps> = (props) => {
  const st = useStage(props);
  const { t, frame, fps } = st;
  const { width: W, height: H } = useVideoConfig();
  const list = shots(props.lines, props.duration);
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Audio src={staticFile(`jobs/${props.job}/voice.wav`)} />
      {list.map((sh, i) => {
        const f0 = Math.round(sh.from * fps);
        const f1 = Math.round(sh.to * fps) + (i < list.length - 1 ? FADE : 0);
        if (frame < f0 || frame >= f1) return null;
        const fade = i === 0 ? 1 : interpolate(frame, [f0, f0 + FADE], [0, 1], { extrapolateRight: "clamp" });
        const p = (t - sh.from) / Math.max(1, sh.to - sh.from);
        const subject = subjectAt(sh, t);
        const kind = sh.line.shot;
        let body: React.ReactNode;
        if (kind === "split") {
          body = (
            <>
              <Viewport x={0} y={0} w={958} h={H} cam={camFor({ host: "nolan", kind: "split" }, p)} st={st} id={`a${i}`} />
              <Viewport x={962} y={0} w={958} h={H} cam={camFor({ host: "maya", kind: "split" }, p)} st={st} id={`b${i}`} />
              <div style={{ position: "absolute", left: 958, top: 0, width: 4, height: H, background: C.teal }} />
            </>
          );
        } else if (kind.startsWith("chart:")) {
          const left = sh.line.speaker === "nolan";
          const vw = 780;
          body = (
            <>
              <Viewport x={left ? 0 : W - vw} y={0} w={vw} h={H} cam={camFor({ host: subject, kind: "chart" }, p)} st={st} id={`c${i}`} />
              <div style={{ position: "absolute", top: 0, bottom: 0, left: left ? vw : 0, width: W - vw, background: C.navy }}>
                <Panel style={{ left: 56, right: 56, top: 120, bottom: 170 }}>
                  <Graphic sh={sh} props={props} t={t} w={W - vw - 112 - 96} h={H - 290 - 96} size={1} />
                </Panel>
              </div>
            </>
          );
        } else {
          const view: View = kind === "wide" ? { host: "both", kind: "wide" } : { host: subject, kind: kind as View["kind"] };
          body = <Viewport x={0} y={0} w={W} h={H} cam={camFor(view, p)} st={st} id={`v${i}`} />;
        }
        return (
          <AbsoluteFill key={i} style={{ opacity: fade }}>
            {body}
          </AbsoluteFill>
        );
      })}
      {/* name tags the first time each host speaks */}
      {props.lines.slice(0, 2).map((l) => {
        const r = ease((t - l.start - 0.2) / 0.35) * (1 - ease((t - l.start - 3.6) / 0.35));
        if (r <= 0) return null;
        return (
          <div key={l.speaker} style={{ position: "absolute", left: l.speaker === "nolan" || props.lines[1].shot !== "wide" ? 70 : W - 520, bottom: 150 }}>
            <NameTag host={l.speaker} reveal={r} />
          </div>
        );
      })}
      <Chrome props={props} t={t} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 58, display: "flex", justifyContent: "center" }}>
        <Caption lines={props.lines} t={t} size={40} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 9:16 (own composition, not a crop)

export const PodcastShort: React.FC<PodcastProps> = (props) => {
  const st = useStage(props);
  const { t, frame, fps } = st;
  const { width: W, height: H } = useVideoConfig();
  const list = shots(props.lines, props.duration);
  const camTop = 860;
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Audio src={staticFile(`jobs/${props.job}/voice.wav`)} />
      {list.map((sh, i) => {
        const f0 = Math.round(sh.from * fps);
        const f1 = Math.round(sh.to * fps) + (i < list.length - 1 ? FADE : 0);
        if (frame < f0 || frame >= f1) return null;
        const fade = i === 0 ? 1 : interpolate(frame, [f0, f0 + FADE], [0, 1], { extrapolateRight: "clamp" });
        const p = (t - sh.from) / Math.max(1, sh.to - sh.from);
        const subject = subjectAt(sh, t);
        const kind = sh.line.shot;
        let top: React.ReactNode;
        if (kind.startsWith("chart:")) {
          top = (
            <Panel style={{ left: 40, right: 40, top: 220, height: 560, padding: 32 }}>
              <Graphic sh={sh} props={props} t={t} w={W - 80 - 64} h={480} size={kind === "chart:sectors" ? 0.84 : 0.9} />
            </Panel>
          );
        } else if (kind === "split") {
          top = <Viewport x={40} y={220} w={W - 80} h={560} cam={{ ...camFor({ host: other(sh.line.speaker), kind: "close" }, p), z: 2.2 }} st={st} id={`s${i}`} />;
        } else if (sh.idx === 1) {
          top = (
            <Panel style={{ left: 40, right: 40, top: 220, height: 560, padding: 36 }}>
              <Disclaimer label={props.demo.label} p={p} size={0.82} />
            </Panel>
          );
        } else {
          top = (
            <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", opacity: ease(p * 4) }}>
              <TitleCard size={1.05} />
            </div>
          );
        }
        return (
          <AbsoluteFill key={i} style={{ opacity: fade }}>
            <Viewport x={0} y={camTop} w={W} h={H - camTop} cam={camFor({ host: subject, kind: kind === "close" ? "close" : "tall" }, p)} st={st} id={`t${i}`} />
            {top}
          </AbsoluteFill>
        );
      })}
      {(() => {
        const sh = list.find((s) => t >= s.from && t < s.to);
        if (!sh) return null;
        const who = subjectAt(sh, t);
        return (
          <div style={{ position: "absolute", left: 36, top: camTop + 28 }}>
            <NameTag host={who} reveal={1} scale={0.85} />
          </div>
        );
      })()}
      <Chrome props={props} t={t} vertical />
      <div style={{ position: "absolute", left: 40, right: 40, top: 796, display: "flex", justifyContent: "center", textAlign: "center" }}>
        <Caption lines={props.lines} t={t} size={46} />
      </div>
    </AbsoluteFill>
  );
};
