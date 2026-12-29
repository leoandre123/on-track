import { playbackPosition, type PlaybackState } from "@on-track/shared";
import { useEffect, useRef } from "react";

export default function TimedAudio({
  url,
  playback,
}: {
  url: string;
  playback: PlaybackState;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const { isRunning, startedAt, anchor } = playback;

  useEffect(() => {
    const audio = new Audio(url);
    ref.current = audio;

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      ref.current = null;
    };
  }, [url, playback]);

  useEffect(() => {
    const audio = ref.current;
    if (!audio) return;

    const pb = { isRunning, startedAt, anchor };

    const sync = () => {
      const target = playbackPosition(pb) / 1000;
      if (Math.abs(audio.currentTime - target) > 0.3)
        audio.currentTime = target;
      if (isRunning && audio.paused) audio.play().catch(() => {});
      if (!isRunning && !audio.paused) audio.pause();
    };

    sync();

    audio.addEventListener("loadedmetadata", sync);
    const id = setInterval(sync, 2000);
    return () => {
      audio.removeEventListener("loadedmetadata", sync);
      clearInterval(id);
    };
  }, [url, isRunning, startedAt, anchor]);

  return null;
}
