import { useEffect, useState } from "react";
import themeUrl from "../../../assets/theme.mp3";
import StageLights from "../components/StageLights";
import SyncedAudio from "@/pages/tv/components/SyncedAudio";

type Props = { startedAt: number };

export default function TvIntro({ startedAt }: Props) {
  const [light, setLight] = useState(() => sample(0));

  useEffect(() => {
    let frame = requestAnimationFrame(function tick() {
      setLight(sample((Date.now() - startedAt) / 1000));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [startedAt]);

  return (
    <>
      <SyncedAudio
        url={themeUrl}
        playback={{ anchor: 0, isRunning: true, startedAt: startedAt }}
      />
      <StageLights dim={light.dim} strength={light.strength} />
    </>
  );
}

type Keyframe = { t: number; dim: number; strength: number };

const TIMELINE: Keyframe[] = [
  { t: 0, dim: 0, strength: 0 },
  { t: 1.5, dim: 1, strength: 1 },
  { t: 28, dim: 1, strength: 1 },
  { t: 31, dim: 0, strength: 0 },
];

function sample(t: number) {
  const next = TIMELINE.findIndex((k) => k.t > t);
  if (next === -1) return TIMELINE[TIMELINE.length - 1];
  if (next === 0) return TIMELINE[0];
  const a = TIMELINE[next - 1],
    b = TIMELINE[next];
  const p = (t - a.t) / (b.t - a.t); // 0..1 between the two keyframes
  return {
    dim: a.dim + (b.dim - a.dim) * p,
    strength: a.strength + (b.strength - a.strength) * p,
  };
}
