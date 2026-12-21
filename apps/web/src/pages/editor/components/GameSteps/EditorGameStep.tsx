import { Accordion, ActionIcon, Flex, Group, Text } from "@mantine/core";
import type {
  ClosestStep,
  GameStep,
  JingleStep,
  MusicStep,
  QuestionStep,
} from "@on-track/shared";
import { ArrowDown, ArrowUp, Trash } from "lucide-react";
import EditorTripStep from "./EditorTripStep";

export type EditorStepProps<T extends GameStep> = {
  projectId: string;
  step: T;
  onChanged: (step: T) => void;
};
export default function EditorGameStep({
  projectId,
  step,
  onChanged,
  id,
}: EditorStepProps<GameStep> & { id: string }) {
  return (
    <Accordion.Item value={id}>
      <Accordion.Control>
        <Group>
          <Text>{step.kind.toUpperCase()}</Text>
          <div style={{ flex: 1 }}></div>
          <ActionIcon color="red">
            <Trash width={"70%"} />
          </ActionIcon>
          <Group gap="2px">
            <ActionIcon>
              <ArrowUp width={"70%"} />
            </ActionIcon>
            <ActionIcon>
              <ArrowDown width={"70%"} />
            </ActionIcon>
          </Group>
        </Group>
      </Accordion.Control>
      <Accordion.Panel>
        {Content({ projectId, step, onChanged })}
      </Accordion.Panel>
    </Accordion.Item>
  );
}

function Content({ projectId, step, onChanged }: EditorStepProps<GameStep>) {
  switch (step.kind) {
    case "jingle":
      return Jingle({ projectId, step, onChanged });
    case "trip":
      return (
        <EditorTripStep
          projectId={projectId}
          step={step}
          onChanged={onChanged}
        />
      );
    case "question":
      return Question({ projectId, step, onChanged });
    case "music":
      return Music({ projectId, step, onChanged });
    case "closest":
      return Closest({ projectId, step, onChanged });
  }
}

function Jingle({}: EditorStepProps<JingleStep>) {
  return (
    <Flex>
      <Text>Jingle</Text>
    </Flex>
  );
}

function Question({}: EditorStepProps<QuestionStep>) {
  return <Text>Question</Text>;
}
function Music({}: EditorStepProps<MusicStep>) {
  return <Text>Music</Text>;
}
function Closest({}: EditorStepProps<ClosestStep>) {
  return <Text>Closest</Text>;
}
