import type { GameStep, GameStepKind } from "@on-track/shared";
import { Map, Music2, QuestionMark, TrainHighSpeed } from "lucide-react";
import styles from "./GameStep.module.css";
import { useNow } from "../../../lib/useNow";

interface Props {
  step: GameStep;
  startedAt: number;
  active: boolean;
  onClick: () => void;
}

function getIcon(kind: GameStepKind) {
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
  }
}

export default function GameStep({ step, startedAt, active, onClick }: Props) {
  const icon = getIcon(step.kind);
  const details = getDetails(step);

  const now = useNow(500);
  const duration = Math.floor((now - startedAt) / 1000);

  return (
    <>
      <div
        className={`${styles.gamestep} ${active ? styles.active : ""}`}
        onClick={onClick}>
        <div className={styles.gamestepIcon}>{icon}</div>
        <div className={styles.gamestepDetails}> {details}</div>
        <div className={styles.gamestepTimer}>
          {active && <span>{duration} s</span>}
        </div>
      </div>
    </>
  );
}
