import { Accordion, ActionIcon, Group, Stack, Text } from "@mantine/core";
import type {
  ClosestStep,
  GameStep,
  GameStepKind,
  QuestionStep,
  TripStep,
} from "@on-track/shared";
import {
  GripVertical,
  Map,
  Music2,
  Music4,
  QuestionMark,
  TrainFront,
  Trash,
} from "lucide-react";
import EditorTripStep from "./EditorTripStep";
import type { DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import EditorQuestionStep from "./EditorQuestionStep";
import { memo } from "react";
import EditorClosestStep from "./EditorClosestStep";

type Props = {
  projectId: string;
  step: GameStep;
  //onChanged: (step: GameStep) => void;
  onUpdate: (id: string, fn: (step: GameStep) => void) => void;
  onRemove: (id: string) => void;
  dragHandleProps: DraggableProvidedDragHandleProps | null;
};

export type EditorStepProps<T extends GameStep> = {
  projectId: string;
  step: T;
  //onChanged: (step: T) => void;
  update: (fn: (step: T) => void) => void;
};

export default memo(function EditorGameStep({
  projectId,
  step,
  onUpdate,
  dragHandleProps,
  onRemove,
}: Props) {
  const update = (fn: (s: GameStep) => void) => onUpdate(step.id, fn);
  return (
    <Accordion.Item value={step.id}>
      <Group wrap="nowrap">
        <div {...dragHandleProps} style={{ padding: 8, cursor: "grab" }}>
          <GripVertical size={18} />
        </div>
        <Accordion.Control>
          <StepIcon kind={step.kind} />
          <Stack>
            <Text>{GetStepName(step.kind)}</Text>
            <StepDetails step={step} />
          </Stack>
        </Accordion.Control>
        <ActionIcon color="red" onClick={() => onRemove(step.id)}>
          <Trash width={"70%"} />
        </ActionIcon>
      </Group>
      <Accordion.Panel>
        <StepContent step={step} projectId={projectId} update={update} />
      </Accordion.Panel>
    </Accordion.Item>
  );
});

export function StepIcon({ kind }: { kind: GameStepKind }) {
  switch (kind) {
    case "jingle":
      return <Music2 />;
    case "trip":
      return <TrainFront />;
    case "question":
      return <QuestionMark />;
    case "music":
      return <Music4 />;
    case "closest":
      return <Map />;
  }
}

export function GetStepName(kind: GameStepKind) {
  switch (kind) {
    case "jingle":
      return "Jingle";
    case "trip":
      return "Trip";
    case "question":
      return "Trip question";
    case "music":
      return "Music question";
    case "closest":
      return "Closest wins";
  }
}

function StepDetails({ step }: { step: GameStep }) {
  switch (step.kind) {
    case "jingle":
      return <p></p>;
  }
}

function StepContent({ projectId, step, update }: EditorStepProps<GameStep>) {
  switch (step.kind) {
    case "jingle":
      return <Text>Jingle</Text>;
    case "trip":
      return (
        <EditorTripStep
          projectId={projectId}
          step={step}
          update={update as EditorStepProps<TripStep>["update"]}
        />
      );
    case "question":
      return (
        <EditorQuestionStep
          projectId={projectId}
          step={step}
          update={update as EditorStepProps<QuestionStep>["update"]}
        />
      );
    case "music":
      return <Text>Music</Text>;
    case "closest":
      return (
        <EditorClosestStep
          projectId={projectId}
          step={step}
          update={update as EditorStepProps<ClosestStep>["update"]}
        />
      );
  }
}
