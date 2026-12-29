import { useGame } from "@/lib/game/useGame";
import { Button, Card, Group, Stack, Text } from "@mantine/core";
import {
  type ActiveStepOf,
  type Player,
  type QuestionsAnswer,
} from "@on-track/shared";

export default function QuestionsContent() {
  const game = useGame();
  const activeStep = game.state?.activeStep as ActiveStepOf<"question">;
  const stepState = activeStep.state;
  const config = activeStep.config;

  function markAnswer(playerId: string, correct: boolean, idx: number) {
    game.socket.emit("host:stepMessage", config.id, {
      kind: "question",
      type: "markAnswer",
      playerId: playerId,
      correct: correct,
      qIdx: idx,
    });
  }

  return (
    <Stack>
      <Group></Group>
      <Stack>
        {config.questions.map((q, i) => (
          <Card>
            <Stack>
              <Group>
                <Text>{q.question}</Text>
                <Text flex={1}>{q.answer}</Text>
              </Group>
              <Group wrap="wrap">
                {game.state?.players.map((p) => (
                  <AnswerCard
                    player={p}
                    answer={stepState.answers[p.id]?.[i]}
                    onMark={(c) => markAnswer(p.id, c, i)}
                  />
                ))}
              </Group>
            </Stack>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}

function AnswerCard({
  player,
  answer,
  onMark,
}: {
  player: Player;
  answer?: QuestionsAnswer;
  onMark: (correct: boolean) => void;
}) {
  return (
    <Card withBorder>
      <Text>{player.name}</Text>
      <Text>
        {answer?.answer ?? "[No answer]"}
        {answer && (
          <Text span> - {answer?.accepted ? "(Accepted)" : "(Rejected)"}</Text>
        )}
      </Text>
      <Group>
        <Button
          disabled={!answer}
          color="red"
          variant={answer?.accepted ? "outline" : "filled"}
          onClick={() => onMark(false)}
        >
          Reject
        </Button>
        <Button
          disabled={!answer}
          color="green"
          variant={answer?.accepted ? "filled" : "outline"}
          onClick={() => onMark(true)}
        >
          Accept
        </Button>
      </Group>
    </Card>
  );
}
