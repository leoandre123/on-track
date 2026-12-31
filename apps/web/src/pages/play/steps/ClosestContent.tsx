import { WorldMap } from "@/components/WorldMapGl";
import { useGame } from "@/lib/game/useGame";
import { useNow } from "@/lib/useNow";
import { Center, Stack, Title } from "@mantine/core";
import {
  DEFAULT_CLOSEST_DURATION_MS,
  type ActiveStepOf,
  type LonLat,
} from "@on-track/shared";

export default function QuestionsContent() {
  const game = useGame();
  const now = useNow(250);

  const activeStep = game.state?.activeStep as ActiveStepOf<"closest">;
  const stepState = activeStep.state;
  const config = activeStep.config;

  const playing = stepState.round == "playing";
  const currentPos = stepState.playerPositions[game.playerId ?? ""];
  const timePerLoc = config.timePerLocationMs ?? DEFAULT_CLOSEST_DURATION_MS;
  const timeLeft = Math.max(stepState.roundStartedAtMs + timePerLoc - now, 0);

  function updatePos(pos: LonLat) {
    if (!playing) return;

    game.socket.emit("player:stepMessage", config.id, {
      kind: "closest",
      type: "updatePos",
      pos: pos,
    });
  }

  return (
    <Stack flex={1}>
      <WorldMap
        interactable
        onPress={updatePos}
        markers={currentPos ? [{ coords: currentPos }] : []}
      />
      <Center>
        <Title>
          {playing ? `${Math.ceil(timeLeft / 1000)}s` : "Time's up!"}
        </Title>
      </Center>
    </Stack>
  );
}
