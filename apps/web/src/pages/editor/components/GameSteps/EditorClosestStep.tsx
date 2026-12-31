import type { ClosestStep } from "@on-track/shared";
import { Box, Group, Stack, Tabs, TextInput } from "@mantine/core";
import type { EditorStepProps } from "./EditorGameStep";
import { MediaDrop } from "../MediaDrop";
import { WorldMap } from "../../../../components/WorldMapGl";
import { CoordInput } from "../CoordInput";

export default function EditorClosestStep({
  projectId,
  step,
  update,
}: EditorStepProps<ClosestStep>) {
  return (
    <Stack gap="sm">
      <Stack>
        <Box h="50vh" pos="relative">
          <WorldMap
            center={[17.6, 59.9]}
            zoom={3}
            markers={step.locations.map((loc, i) => ({
              coords: loc.coords,
              text: `${i + 1}`,
            }))}
            interactable
          />
        </Box>
        <Tabs>
          <Tabs.List>
            {step.locations.map((_, i) => (
              <Tabs.Tab value={`${i}`}>{i}</Tabs.Tab>
            ))}
          </Tabs.List>

          {step.locations.map((loc, i) => (
            <Tabs.Panel value={`${i}`} py={10}>
              <Group grow key={i} align="start">
                <MediaDrop
                  projectId={projectId}
                  mediaKind="IMAGE"
                  value={loc.mediaId}
                  onUploaded={(media) => {
                    update((s) => {
                      s.locations[i].mediaId = media.file;
                    });
                  }}
                />
                <Stack>
                  <TextInput
                    label="Location"
                    value={loc.location}
                    onChange={(e) => {
                      update((s) => (s.locations[i].location = e.target.value));
                    }}
                  />
                  <CoordInput
                    value={loc.coords}
                    onChange={(c) => {
                      update((s) => (s.locations[i].coords = c));
                    }}
                  />
                </Stack>
              </Group>
            </Tabs.Panel>
          ))}
        </Tabs>
      </Stack>
    </Stack>
  );
}
