import { useGame } from "@/lib/game/useGame";
import { useNow } from "@/lib/useNow";
import { Button, Stack, Text, TextInput, Title } from "@mantine/core";
import {
  currentClueIndex,
  playbackPosition,
  type ActiveStepOf,
} from "@on-track/shared";
import { useState } from "react";

export default function TripContent() {
  const game = useGame();
  const [answer, setAnswer] = useState("");

  const activeStep = game.state?.activeStep as ActiveStepOf<"trip">;
  const stepState = activeStep.state;
  const config = activeStep.config;
  const now = useNow(250);

  const playbackMs = playbackPosition(stepState.playback, now);
  const currentClue = config.clues[currentClueIndex(config, playbackMs)];

  const submission = game.playerId
    ? stepState.answers[game.playerId]
    : undefined;
  const canAnswer = !submission;

  function submit() {
    if (game.state?.stepPhase != "running") return;
    game.socket.emit("player:stepMessage", config.id, {
      kind: "trip",
      type: "guess",
      answer: answer,
    });
  }

  return (
    <Stack align="stretch" justify="center" p="xl">
      <Title ta="center">{currentClue?.points} pts</Title>
      <TextInput
        size="xl"
        value={answer}
        onChange={(e) => setAnswer(e.currentTarget.value)}
        disabled={!canAnswer}
      />
      <Button size="xl" onClick={submit} disabled={!answer || !canAnswer}>
        Submit
      </Button>

      {submission && (
        <Text>
          Answered {submission.answer} at {submission.points} pts
        </Text>
      )}
    </Stack>
  );
}
