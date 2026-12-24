import type { ClosestStep } from "@on-track/shared";
import { Group, Stack, TextInput } from "@mantine/core";
import type { EditorStepProps } from "./EditorGameStep";
import { MediaDrop } from "../MediaDrop";
import { WorldMap } from "../../../../components/WorldMap";
import { CoordInput } from "../CoordInput";

export default function EditorClosestStep({
  projectId,
  step,
  update,
}: EditorStepProps<ClosestStep>) {
  return (
    <Stack gap="sm">
      <MediaDrop
        projectId={projectId}
        mediaKind="VIDEO"
        onUploaded={() => {}}
      />
      <Stack>
        <WorldMap
          center={[17.6, 59.9]}
          zoom={3}
          markers={step.locations.map((loc, i) => ({
            coords: loc.coords,
            text: `${i + 1}`,
          }))}
          interactable
        />
        {step.locations.map((loc, i) => (
          <Group key={i}>
            <CoordInput
              value={loc.coords}
              onChange={(c) => {
                update((s) => (s.locations[i].coords = c));
              }}
            />
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}
