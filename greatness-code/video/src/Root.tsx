import { CalculateMetadataFunction, Composition } from "remotion";
import "./fonts";
import { Greatness, type GreatnessProps } from "./greatness/Greatness";

const FPS = 30;
const meta: CalculateMetadataFunction<GreatnessProps> = async ({ props }) => ({
  durationInFrames: Math.max(1, props.durationInFrames),
});

const defaults: GreatnessProps = {
  fps: FPS,
  durationInFrames: 150,
  audio: "",
  title: "Preview",
  person: "",
  scenes: [{ start: 0, end: 5, chapter: 0, silent: true, shots: [{ type: "brand" }] }],
  captions: [],
  media: {},
  chapters: [],
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Greatness" component={Greatness} width={1920} height={1080} fps={FPS}
      durationInFrames={150} defaultProps={defaults} calculateMetadata={meta} />
    <Composition id="GreatnessShort" component={Greatness} width={1080} height={1920} fps={FPS}
      durationInFrames={150} defaultProps={defaults} calculateMetadata={meta} />
  </>
);
