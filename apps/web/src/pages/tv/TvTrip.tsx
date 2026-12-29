import { useGame } from "@/lib/game/useGame";
import TripVideo from "@/pages/tv/components/TripVideo";
import { Center } from "@mantine/core";
import type { TripStep, TripStepState } from "@on-track/shared";

export default function TvTrip() {
  const game = useGame();
  const stepState = game.state!.activeStep!.state as TripStepState;
  const config = game.state!.activeStep!.config as TripStep;

  return (
    <Center>
      <TripVideo config={config} playback={stepState.playback} />
    </Center>
  );
}
