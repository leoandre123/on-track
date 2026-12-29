import { getActiveGameMediaUrl } from "@/lib/api/media";
import {
  DEFAULT_TRIP_DURATION_MS,
  playbackPosition,
  type PlaybackState,
  type TripStep,
} from "@on-track/shared";
import { useEffect, useRef } from "react";

export default function TripVideo({
  config,
  playback,
}: {
  config: TripStep;
  playback: PlaybackState;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const tripMs = config.lengthMs ?? DEFAULT_TRIP_DURATION_MS;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const sync = () => {
      if (!video.duration) return;
      const rate = video.duration / (tripMs / 1000);
      const target = (playbackPosition(playback) / 1000) * rate;

      video.playbackRate = rate;
      if (Math.abs(video.currentTime - target) > 0.3)
        video.currentTime = target;

      if (playback.isRunning && video.paused) video.play().catch(() => {});
      if (!playback.isRunning && !video.paused) video.pause();
    };

    sync();
    video.addEventListener("loadedmetadata", sync);
    const id = setInterval(sync, 1000);
    return () => {
      video.removeEventListener("loadedmetadata", sync);
      clearInterval(id);
    };
  }, [playback, tripMs]);

  const url = getActiveGameMediaUrl(config.videoUrl);

  return <video ref={ref} src={url} muted playsInline />;
}
