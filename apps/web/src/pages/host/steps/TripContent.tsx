import { formatDuration } from "@/lib/format";
import { useGame } from "@/lib/game/useGame";
import { useNow } from "@/lib/useNow";
import { Button, Card, Group, Stack, Text } from "@mantine/core";
import {
  DEFAULT_TRIP_DURATION_MS,
  type ActiveStepOf,
  type Player,
  type TripAnswer,
  type TripClue,
} from "@on-track/shared";

export default function TripContent() {
  const game = useGame();
  const activeStep = game.state?.activeStep as ActiveStepOf<"trip">;
  const stepState = activeStep.state;
  const config = activeStep.config;
  const now = useNow(250);

  const ms = stepState.playback.isRunning
    ? stepState.playback.anchor + (now - stepState.playback.startedAt)
    : stepState.playback.anchor;
  const tripDur = config.lengthMs ?? DEFAULT_TRIP_DURATION_MS;

  const timePerClue = tripDur / config.clues.length;

  const currentClue = Math.min(
    Math.floor(ms / timePerClue),
    config.clues.length - 1,
  );
  const currentClueTimeLeft = timePerClue - (ms % timePerClue);

  function pause() {
    game.socket.emit("host:stepMessage", config.id, {
      kind: "trip",
      type: "pause",
    });
  }
  function resume() {
    game.socket.emit("host:stepMessage", config.id, {
      kind: "trip",
      type: "resume",
    });
  }
  function markAnswer(playerId: string, correct: boolean) {
    game.socket.emit("host:stepMessage", config.id, {
      kind: "trip",
      type: "markAnswer",
      playerId: playerId,
      correct: correct,
    });
  }

  return (
    <Stack>
      <Group>
        <Text>
          Playback: {formatDuration(ms)}/{formatDuration(tripDur)}
          {stepState.playback.isRunning ? "" : "(PAUSED)"}
        </Text>
        {game.state?.stepPhase == "running" && (
          <Button onClick={stepState.playback.isRunning ? pause : resume}>
            {stepState.playback.isRunning ? "Pause" : "Resume"}
          </Button>
        )}
      </Group>
      <Stack>
        {config.clues.map((clue, i) => (
          <ClueCard
            clue={clue}
            active={i == currentClue}
            timeLeft={currentClueTimeLeft}
          />
        ))}
      </Stack>
      <Group>
        {game.state?.players.map((p) => (
          <AnswerCard
            player={p}
            answer={stepState.answers[p.id]}
            onMark={(c) => markAnswer(p.id, c)}
          />
        ))}
      </Group>
    </Stack>
  );
}

function ClueCard({
  clue,
  active,
  timeLeft,
}: {
  clue: TripClue;
  active: boolean;
  timeLeft: number;
}) {
  return (
    <Card bg={active ? "blue" : ""}>
      <Group>
        <Text>{clue.points}</Text>
        <Text flex={1}>{clue.text}</Text>
        <Text w="2rem">{active && formatDuration(timeLeft)}</Text>
      </Group>
    </Card>
  );
}

function AnswerCard({
  player,
  answer,
  onMark,
}: {
  player: Player;
  answer?: TripAnswer;
  onMark: (correct: boolean) => void;
}) {
  return (
    <Card>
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
