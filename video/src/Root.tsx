import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import "./fonts";
import { HostTest, HostTestVertical, type HostTestProps } from "./show/HostTest";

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

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="HostTest" component={HostTest} width={1920} height={1080} fps={FPS} durationInFrames={150} defaultProps={defaults} calculateMetadata={meta} />
    <Composition id="HostTestVertical" component={HostTestVertical} width={1080} height={1920} fps={FPS} durationInFrames={150} defaultProps={defaults} calculateMetadata={meta} />
  </>
);
