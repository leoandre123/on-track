import { useGame } from "@/lib/game/useGame";
import ProjectCard from "@/pages/editor/components/ProjectCard";
import {
  Box,
  Button,
  Center,
  Divider,
  Flex,
  Group,
  Stack,
} from "@mantine/core";
import type { ProjectInfo } from "@on-track/shared";
import { useEffect, useState } from "react";

export default function LobbyContent() {
  const game = useGame();
  const [projects, setProjects] = useState<ProjectInfo[]>([]);

  function startGame() {
    if (game.state?.phase == "lobby") game.socket.emit("host:start");
  }
  function getProjects() {
    game.socket.emit("host:listProjects", setProjects);
  }
  function loadProject(projectId: string) {
    game.socket.emit("host:loadProject", projectId);
  }

  useEffect(() => {
    getProjects();
  }, []);

  if (!game.state?.projectId || !game.state.project) {
    return (
      <Center flex={1}>
        <Flex>
          {projects.map((proj) => (
            <ProjectCard
              project={proj}
              onClick={() => {
                loadProject(proj.id);
              }}
            />
          ))}
        </Flex>
      </Center>
    );
  }

  return (
    <Stack flex={1} h="100%">
      <Group>
        <ProjectCard
          project={{
            name: game.state.project.settings.name,
            id: game.state.projectId,
          }}
        />
      </Group>
      <Divider />
      <Box flex={1} />
      <Button size="xl" color="green" onClick={startGame}>
        Start Game
      </Button>
    </Stack>
  );
}
