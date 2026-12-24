import type { TripStep } from "@on-track/shared";
import { Stack, TextInput, Text, Group } from "@mantine/core";
import { MediaDrop } from "../MediaDrop";
import type { EditorStepProps } from "./EditorGameStep";
import { CoordInput } from "../CoordInput";

export default function EditorTripStep({
  projectId,
  step,
  update,
}: EditorStepProps<TripStep>) {
  return (
    <Stack gap="sm">
      <Text>Trip</Text>
      <Group grow>
        <TextInput
          label="Destination"
          value={step.destination}
          onChange={(e) => {
            const value = e.currentTarget.value;
            update((s) => {
              s.destination = value;
            });
          }}
        />
        <CoordInput
          value={step.destinationCoords}
          onChange={(c) => {
            const value = c;
            update((s) => {
              s.destinationCoords = value;
            });
          }}
        />
      </Group>
      <Group grow>
        <TextInput
          label={`Trip duration (${(step.lengthSeconds ?? 180) / step.clues.length}s per hint)`}
          type="number"
          value={step.lengthSeconds}
          placeholder="180"
          rightSection="s"
          onChange={(e) => {
            const value = e.currentTarget.value;
            const dur = value.length == 0 ? undefined : Number.parseInt(value);
            update((s) => {
              s.lengthSeconds = dur;
            });
          }}
        />
      </Group>
      <MediaDrop
        projectId={projectId}
        mediaKind="VIDEO"
        value={step.videoUrl}
        onUploaded={(id) => {
          update((s) => {
            s.videoUrl = id;
          });
        }}
      />
      <Text>Clues</Text>
      <Stack>
        {step.clues?.map((clue, i) => (
          <Group key={i}>
            <TextInput
              label="Pts."
              type="number"
              value={clue.points}
              onChange={(e) => {}}
              w="4rem"
            />
            <TextInput
              label="Video URL"
              value={clue.text}
              onChange={(e) => {}}
              flex={1}
            />
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
