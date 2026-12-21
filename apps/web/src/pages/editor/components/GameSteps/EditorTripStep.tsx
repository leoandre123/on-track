import type { TripStep } from "@on-track/shared";
import type { EditorStepProps } from "./EditorGameStep";
import { Stack, TextInput, Text, Group } from "@mantine/core";
import { MediaDrop } from "../MediaDrop";

export default function EditorTripStep({
  projectId,
  step,
  onChanged,
}: EditorStepProps<TripStep>) {
  return (
    <Stack gap="sm">
      <Text>Trip</Text>
      <Group grow>
        <TextInput
          label="Destination"
          value={step.destination}
          onChange={(e) =>
            onChanged({ ...step, destination: e.currentTarget.value })
          }
        />
        <TextInput
          label="Destination Coordinates"
          value={step.destinationCoords}
          onChange={(e) =>
            onChanged({ ...step, destinationCoords: e.currentTarget.value })
          }
        />
      </Group>
      <MediaDrop projectId={projectId} accept={[]} onUploaded={() => {}} />
      <Text>Clues</Text>
      <Stack>
        {step.clues?.map((clue, i) => (
          <Group>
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
              onChange={(e) => ({ ...step, clues:  })}
              flex={1}
            />
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
