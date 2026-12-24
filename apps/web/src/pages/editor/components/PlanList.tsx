import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { Accordion, Button, Flex } from "@mantine/core";
import type { GameStep } from "@on-track/shared";
import { memo } from "react";
import EditorGameStep from "./GameSteps/EditorGameStep";

type Props = {
  projectId: string;
  plan: GameStep[];
  onUpdate: (id: string, fn: (s: GameStep) => void) => void;
  onRemove: (id: string) => void;
  onMove: (from: number, to: number) => void;
  onAdd: () => void;
};

export default function PlanList({
  projectId,
  plan,
  onUpdate,
  onRemove,
  onMove,
  onAdd,
}: Props) {
  function onDragEnd({ source, destination }: DropResult) {
    if (!destination) return;
    if (destination.index === source.index) return;
    onMove(source.index, destination.index);
  }

  return (
    <Flex direction="column" gap="sm">
      <Accordion>
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="plan">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps}>
                {plan.map((step, i) => (
                  <StepRow
                    key={step.id}
                    step={step}
                    index={i}
                    projectId={projectId!}
                    onUpdate={onUpdate}
                    onRemove={onRemove}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </Accordion>
      <Button
        justify="center"
        fullWidth
        variant="default"
        bd="1px dashed"
        onClick={onAdd}
      >
        +
      </Button>
    </Flex>
  );
}

type RowProps = {
  step: GameStep;
  index: number;
  projectId: string;
  onUpdate: (id: string, fn: (step: GameStep) => void) => void;
  onRemove: (id: string) => void;
};

const StepRow = memo(function StepRow({
  step,
  index,
  projectId,
  onUpdate,
  onRemove,
}: RowProps) {
  return (
    <Draggable draggableId={step.id} index={index}>
      {(provided) => (
        <div ref={provided.innerRef} {...provided.draggableProps}>
          <EditorGameStep
            step={step}
            projectId={projectId}
            onUpdate={onUpdate}
            onRemove={onRemove}
            dragHandleProps={provided.dragHandleProps}
          />
        </div>
      )}
    </Draggable>
  );
});
