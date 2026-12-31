import { DEFAULT_TRIP_DURATION_MS, type TripStep } from "@on-track/shared";
import { Stack, TextInput, Text, Group } from "@mantine/core";
import { MediaDrop } from "../MediaDrop";
import type { EditorStepProps } from "./EditorGameStep";
import { CoordInput } from "../CoordInput";
import { uploadTripVideo } from "@/lib/api/media";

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
          label="Source (optional)"
          value={step.source}
          onChange={(e) => {
            const value = e.currentTarget.value;
            update((s) => {
              s.source = value.length ? value : undefined;
            });
          }}
        />
        <CoordInput
          value={step.sourceCoords}
          onChange={(c) => {
            const value = c;
            update((s) => {
              s.sourceCoords = value;
            });
          }}
        />
      </Group>
      <Group grow>
        <TextInput
          label={`Trip duration (${(step.lengthMs ?? DEFAULT_TRIP_DURATION_MS) / 1000 / step.clues.length}s per hint)`}
          type="number"
          value={step.lengthMs ? step.lengthMs / 1000 : undefined}
          placeholder={`${DEFAULT_TRIP_DURATION_MS / 1000}`}
          rightSection="s"
          onChange={(e) => {
            const value = e.currentTarget.value;
            const dur = value.length == 0 ? undefined : Number.parseInt(value);
            update((s) => {
              s.lengthMs = dur ? Math.max(dur * 1000, 0) : undefined;
            });
          }}
        />
      </Group>
      <MediaDrop
        projectId={projectId}
        mediaKind="VIDEO"
        value={step.videoUrl}
        onDrop={async (files) => {
          try {
            const { file } = await uploadTripVideo(projectId, files[0]);
            update((s) => {
              s.videoUrl = file;
            });
          } catch {
            console.error("Error");
          }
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
              onChange={() => {}}
              w="4rem"
            />
            <TextInput
              label="Text"
              value={clue.text}
              onChange={(e) => {
                const val = e.currentTarget.value;
                update((s) => {
                  s.clues[i].text = val;
                });
              }}
              flex={1}
            />
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
