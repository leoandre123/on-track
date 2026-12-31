import { playbackPosition, type PlaybackState } from "@on-track/shared";
import { useEffect, useRef } from "react";

export default function SyncedAudio({
  url,
  playback,
}: {
  url: string;
  playback: PlaybackState;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const { isRunning, startedAt, anchor } = playback;
  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const pb = { isRunning, startedAt, anchor };

    const sync = () => {
      const target = playbackPosition(pb) / 1000;
      if (Math.abs(video.currentTime - target) > 0.3)
        video.currentTime = target;
      if (isRunning && video.paused) video.play().catch(() => {});
      if (!isRunning && !video.paused) video.pause();
    };

    sync();

    video.addEventListener("loadedmetadata", sync);
    const id = setInterval(sync, 2000);
    return () => {
      video.removeEventListener("loadedmetadata", sync);
      clearInterval(id);
    };
  }, [url, isRunning, startedAt, anchor]);

  return (
    <video
      ref={ref}
      src={url}
      playsInline
      style={{ maxWidth: "100%", height: "100%", objectFit: "contain" }}
    />
  );
}
