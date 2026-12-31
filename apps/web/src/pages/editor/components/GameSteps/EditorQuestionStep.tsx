import type { QuestionStep } from "@on-track/shared";
import { Stack, TextInput, Group, Textarea } from "@mantine/core";
import type { EditorStepProps } from "./EditorGameStep";
import { MediaDrop } from "../MediaDrop";

export default function EditorTripStep({
  projectId,
  step,
  update,
}: EditorStepProps<QuestionStep>) {
  return (
    <Stack gap="sm">
      <MediaDrop
        projectId={projectId}
        mediaKind="VIDEO"
        value={step.media?.file}
        onUploaded={(media) => {
          update((s) => {
            s.media = media;
          });
        }}
      />
      <Stack>
        {step.questions?.map((q, i) => (
          <Group key={i}>
            <Textarea
              label="Question"
              value={q.question}
              onChange={(e) => {
                const value = e.currentTarget.value;
                update((s) => {
                  s.questions[i].question = value;
                });
              }}
              flex={1}
            />
            <TextInput
              label="Answer"
              value={q.answer}
              onChange={(e) => {
                const value = e.currentTarget.value;
                update((s) => {
                  s.questions[i].answer = value;
                });
              }}
            />
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
