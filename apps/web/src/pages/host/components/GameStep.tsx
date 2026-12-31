import type { GameStep, GameStepKind } from "@on-track/shared";
import {
  Map,
  Music2,
  QuestionMark,
  TrainHighSpeed,
  UserGroup,
} from "lucide-react";
import { useNow } from "../../../lib/useNow";
import { Card, Group, Text } from "@mantine/core";
import {
  Children,
  isValidElement,
  type PropsWithChildren,
  type ReactNode,
} from "react";

interface Props {
  step: GameStep;
  startedAt: number;
  active: boolean;
  onClick: () => void;
}

interface GamePlanStepProps {
  color?: string;
  onClick?: () => void;
  children?: ReactNode;
}
export function GamePlanStep({ color, onClick, children }: GamePlanStepProps) {
  const parts = Children.toArray(children);
  const find = (type: unknown) =>
    parts.find((c) => isValidElement(c) && c.type === type);

  return (
    <>
      <Card bg={color} style={{ cursor: "pointer" }} onClick={onClick}>
        <Group wrap="nowrap">
          {find(GamePlanStep.Leading)}
          <Text flex={1}> {find(GamePlanStep.Title)}</Text>
          {find(GamePlanStep.Trailing)}
        </Group>
      </Card>
    </>
  );
}

GamePlanStep.Leading = (props: PropsWithChildren) => props.children;
GamePlanStep.Trailing = (props: PropsWithChildren) => props.children;
GamePlanStep.Title = (props: PropsWithChildren) => props.children;

export function LobbyStep({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  return (
    <GamePlanStep color={active ? "green" : ""} onClick={onClick}>
      <GamePlanStep.Leading>
        <UserGroup />
      </GamePlanStep.Leading>
      <GamePlanStep.Title>Lobby</GamePlanStep.Title>
    </GamePlanStep>
  );
}
export function JingleStep({
  startedAt,
  active,
  onClick,
}: {
  active: boolean;
  startedAt: number;
  onClick: () => void;
}) {
  const now = useNow(500);
  const duration = Math.floor((now - startedAt) / 1000);

  return (
    <GamePlanStep color={active ? "green" : ""} onClick={onClick}>
      <GamePlanStep.Leading>
        <Music2 />
      </GamePlanStep.Leading>
      <GamePlanStep.Title>Intro</GamePlanStep.Title>
      <GamePlanStep.Trailing>
        {active && <span>{formatTime(Math.min(duration, 9999))}</span>}
      </GamePlanStep.Trailing>
    </GamePlanStep>
  );
}

export default function GameStep({ step, startedAt, active, onClick }: Props) {
  const details = getDetails(step);

  const now = useNow(500);
  const duration = Math.floor((now - startedAt) / 1000);

  return (
    <GamePlanStep color={active ? "green" : ""} onClick={onClick}>
      <GamePlanStep.Leading>
        <StepIcon kind={step.kind} />
      </GamePlanStep.Leading>
      <GamePlanStep.Title>{details}</GamePlanStep.Title>
      <GamePlanStep.Trailing>
        {active && <span>{formatTime(Math.min(duration, 9999))}</span>}
      </GamePlanStep.Trailing>
    </GamePlanStep>
  );
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${`${seconds % 60}`.padStart(2, "0")}`;
}

function StepIcon({ kind }: { kind: GameStepKind }) {
  switch (kind) {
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
