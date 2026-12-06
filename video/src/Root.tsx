import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import "./fonts";
import { HostTest, HostTestVertical, type HostTestProps } from "./show/HostTest";
import { HeadsStill, WideStill } from "./show/Stills";
import { Podcast, PodcastShort, type PodcastProps } from "./show/Podcast";
import { Still } from "remotion";

const FPS = 30;
const meta: CalculateMetadataFunction<HostTestProps> = async ({ props }) => ({
  durationInFrames: Math.max(1, Math.ceil(props.duration * FPS)),
});
const defaults: HostTestProps = {
  job: "hosttest",
  duration: 5,
  lines: [],
  env: [],
  demo: { label: "DEMO · ILLUSTRATIVE DATA", index: { name: "Demo Index", change_pct: 0, path: [0, 0] }, sectors: [] },
};

const pmeta: CalculateMetadataFunction<PodcastProps> = async ({ props }) => ({
  durationInFrames: Math.max(1, Math.ceil(props.duration * FPS)),
});
const pdefaults: PodcastProps = { job: "poc", duration: 5, lines: [], env: { nolan: [], maya: [] }, demo: defaults.demo };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HostTest" component={HostTest} width={1920} height={1080} fps={FPS} durationInFrames={150} defaultProps={defaults} calculateMetadata={meta} />
    <Composition id="HostTestVertical" component={HostTestVertical} width={1080} height={1920} fps={FPS} durationInFrames={150} defaultProps={defaults} calculateMetadata={meta} />
    <Composition id="Podcast" component={Podcast} width={1920} height={1080} fps={FPS} durationInFrames={150} defaultProps={pdefaults} calculateMetadata={pmeta} />
    <Composition id="PodcastShort" component={PodcastShort} width={1080} height={1920} fps={FPS} durationInFrames={150} defaultProps={pdefaults} calculateMetadata={pmeta} />
    <Still id="Heads" component={HeadsStill} width={1920} height={1080} />
    <Still id="Wide" component={WideStill} width={1920} height={1080} defaultProps={{ cx: 960, cy: 540, z: 1 }} />
  </>
);
