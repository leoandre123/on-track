import type { GameStep, GameStepKind } from "@on-track/shared";
import { Map, Music2, QuestionMark, TrainHighSpeed } from "lucide-react";
import { useNow } from "../../../lib/useNow";
import { Card, Group, Text } from "@mantine/core";

interface Props {
  step: GameStep;
  startedAt: number;
  active: boolean;
  onClick: () => void;
}

export default function GameStep({ step, startedAt, active, onClick }: Props) {
  const details = getDetails(step);

  const now = useNow(500);
  const duration = Math.floor((now - startedAt) / 1000);

  return (
    <>
      <Card
        bg={`${active ? "green" : ""}`}
        style={{ cursor: "pointer" }}
        onClick={onClick}
      >
        <Group wrap="nowrap">
          <StepIcon kind={step.kind} />
          <Text flex={1}> {details}</Text>
          <div>
            {active && <span>{formatTime(Math.min(duration, 9999))}</span>}
          </div>
        </Group>
      </Card>
    </>
  );
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${`${seconds % 60}`.padStart(2, "0")}`;
}

function StepIcon({ kind }: { kind: GameStepKind }) {
  switch (kind) {
    case "jingle":
      return <Music2 />;
    case "trip":
      return <TrainHighSpeed />;
    case "closest":
      return <Map />;
    case "question":
      return <QuestionMark />;
  }
}

function getDetails(step: GameStep): string {
  switch (step.kind) {
    case "jingle":
      return step.type;
    case "trip":
      return step.destination;
    case "closest":
      return "Närmast vinner";
    case "question":
      return "Frågor";
    case "music":
      return "Musik";
  }
}
