import { Divider, Flex, TextInput } from "@mantine/core";
import type { Project } from "@on-track/shared";
import ProjectCard from "./components/ProjectCard";

type Props = {
  project: Project;
  projectId: string;
  onSwitch: () => void;
  onUpdate: (fn: (p: Project) => void) => void;
};

export default function ProjectProperties({
  project,
  projectId,
  onSwitch,
  onUpdate,
}: Props) {
  return (
    <Flex direction="column" gap="md">
      <ProjectCard
        project={{ name: project.settings.name, id: projectId }}
        onClick={onSwitch}
      />
      <Divider />
      <TextInput
        label="Name"
        value={project.settings.name}
        onChange={(e) => {
          const value = e.currentTarget.value;
          onUpdate((p) => {
            p.settings.name = value;
          });
        }}
      />
    </Flex>
  );
}
