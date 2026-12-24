import {
  Button,
  Divider,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import type { ProjectInfo } from "@on-track/shared";
import { useState } from "react";
import ProjectCard from "./ProjectCard";

type Props = {
  opened: boolean;
  projects: ProjectInfo[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onCreate: (name: string) => Promise<void>;
  canClose?: boolean;
  onClose?: () => void;
};

export default function ProjectPickerModal({
  opened,
  onSelect,
  onCreate,
  projects,
  selectedId,
  canClose,
  onClose,
}: Props) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  return (
    <Modal
      opened={opened}
      onClose={onClose ?? (() => {})}
      withCloseButton={canClose}
      title={creating ? "Create new project" : "Select project"}
    >
      {creating ? (
        <>
          <Stack>
            <TextInput
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Group gap="sm">
              <Button
                onClick={() => {
                  setCreating(false);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  onCreate(name);
                }}
              >
                Create
              </Button>
            </Group>
          </Stack>
        </>
      ) : (
        <>
          <Stack>
            <Stack>
              {projects.map((p) => (
                <ProjectCard
                  project={p}
                  onClick={() => {
                    onSelect(p.id);
                  }}
                  selected={selectedId == p.id}
                />
              ))}
            </Stack>
            <Button
              onClick={() => {
                setCreating(true);
              }}
            >
              New project
            </Button>
          </Stack>
        </>
      )}
    </Modal>
  );
}
