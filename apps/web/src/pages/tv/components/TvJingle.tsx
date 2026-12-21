import { useEffect } from "react";
import themeUrl from "../../../assets/theme.mp3";
import StageLights from "../components/StageLights";

type Props = { startedAt: number };

export default function TvIntro({ startedAt }: Props) {
  useEffect(() => {
    const audio = new Audio(themeUrl);
    // Resume at the right spot if the TV reloads mid-song.
    audio.currentTime = Math.max(0, (Date.now() - startedAt) / 1000);
    audio.play().catch(console.error);

    return () => {
      audio.pause();
    };
  }, [startedAt]);

  return (
    <>
      <StageLights />
    </>
  );
}
