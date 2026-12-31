import { useGame } from "@/lib/game/useGame";
import { Button, Stack, Text, TextInput } from "@mantine/core";
import { type ActiveStepOf } from "@on-track/shared";
import { useState } from "react";

export default function QuestionsContent() {
  const game = useGame();

  const activeStep = game.state?.activeStep as ActiveStepOf<"question">;
  const stepState = activeStep.state;
  const config = activeStep.config;

  const submission = game.playerId
    ? stepState.answers[game.playerId]
    : undefined;

  const [answer, setAnswer] = useState<string[]>(
    config.questions.map((_) => ""),
  );

  const canAnswer = !submission;

  function submit() {
    if (game.state?.stepPhase != "running") return;
    game.socket.emit("player:stepMessage", config.id, {
      kind: "question",
      type: "guess",
      answers: answer,
    });
  }

  return (
    <Stack align="stretch" justify="center" p="xl">
      {config.questions.map((q, i) => (
        <TextInput
          label={q.question}
          size="xl"
          value={answer[i]}
          onChange={(e) => {
            const value = e.currentTarget.value;
            setAnswer((prev) => prev.map((x, j) => (i == j ? value : x)));
          }}
          disabled={!canAnswer}
        />
      ))}

      <Button size="xl" onClick={submit} disabled={!answer || !canAnswer}>
        Submit
      </Button>

      {submission && (
        <Text>
          Answered \n{submission.map((x, i) => `${i + 1}: ${x.answer}`)}
        </Text>
      )}
    </Stack>
  );
}
