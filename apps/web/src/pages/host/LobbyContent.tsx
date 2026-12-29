import { useGame } from "@/lib/game/useGame";
import ProjectCard from "@/pages/editor/components/ProjectCard";
import {
  Box,
  Button,
  Center,
  Divider,
  Flex,
  Group,
  Modal,
  Stack,
} from "@mantine/core";
import type { ProjectInfo } from "@on-track/shared";
import { useEffect, useState } from "react";

export default function LobbyContent() {
  const game = useGame();
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [isSwitchingProject, setIsSwitchingProject] = useState(false);

  function startGame() {
    if (game.state?.phase == "lobby") game.socket.emit("host:start");
  }
  function getProjects() {
    game.socket.emit("host:listProjects", setProjects);
  }
  function loadProject(projectId: string) {
    game.socket.emit("host:loadProject", projectId);
    setIsSwitchingProject(false);
  }

  useEffect(() => {
    getProjects();
  }, []);

  return (
    <>
      {game.project && (
        <Stack flex={1} h="100%">
          <Group>
            <ProjectCard
              project={{
                name: game.project.settings.name,
                id: game.project.id,
              }}
              onClick={() => setIsSwitchingProject(true)}
            />
          </Group>
          <Divider />
          <Box flex={1} />
          <Button size="xl" color="green" onClick={startGame}>
            Start Game
          </Button>
        </Stack>
      )}
      <SelectProjectModal
        projects={projects}
        opened={isSwitchingProject || !game.project}
        onClose={() => setIsSwitchingProject(false)}
        onSelected={loadProject}
      />
    </>
  );
}

function SelectProjectModal({
  projects,
  opened,
  onClose,
  onSelected,
}: {
  projects: ProjectInfo[];
  opened: boolean;
  onClose: () => void;
  onSelected: (projectId: string) => void;
}) {
  return (
    <Modal onClose={onClose} opened={opened}>
      <Center flex={1}>
        <Flex>
          {projects.map((proj) => (
            <ProjectCard
              project={proj}
              onClick={() => {
                onSelected(proj.id);
              }}
            />
          ))}
        </Flex>
      </Center>
    </Modal>
  );
}
