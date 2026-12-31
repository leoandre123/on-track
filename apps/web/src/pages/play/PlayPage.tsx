import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import {
  ActionIcon,
  Box,
  Button,
  Center,
  Grid,
  Group,
  MantineProvider,
  Menu,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import type { GameStateDto } from "@on-track/shared";
import TripContent from "@/pages/play/steps/TripContent";
import QuestionsContent from "@/pages/play/steps/QuestionsContent";
import ClosestContent from "./steps/ClosestContent";
import { theme } from "@/core/theme";
import { modals, ModalsProvider } from "@mantine/modals";
import JoinPage from "./JoinPage";
import { MenuIcon, Settings, UserX } from "lucide-react";

export default function PlayPage() {
  return (
    <>
      <MantineProvider theme={theme} forceColorScheme="dark">
        <ModalsProvider>
          <GameProvider role="player">
            <PlayContent />
          </GameProvider>
        </ModalsProvider>
      </MantineProvider>
    </>
  );
}

export function PlayContent() {
  const game = useGame();

  function leave() {
    modals.openConfirmModal({
      title: "Leave the game?",
      children: "You will lose your score.",
      labels: { confirm: "Leave", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: () => game.socket.emit("player:leave"),
    });
  }

  if (!game.state) return <Center h="100dvh">Connecting…</Center>;
  if (!game.joined) {
    return <JoinPage />;
  }

  return (
    <>
      <Stack h="100dvh" gap={0}>
        <Paper
          shadow="sm"
          bg="var(--mantine-color-default)"
          h="4rem"
          bdrs={0}
          p="sm">
          <Grid h="100%" align="center">
            <Grid.Col span={4}>
              <Text>{game.currentPlayer?.name}</Text>
            </Grid.Col>
            <Grid.Col span={4}>
              <Title order={3} flex={1} ta="center">
                {game.currentPlayer?.score}
              </Title>
            </Grid.Col>
            <Grid.Col span={4} ta="right">
              <Menu shadow="md" width={200}>
                <Menu.Target>
                  <ActionIcon variant="transparent">
                    <MenuIcon />
                  </ActionIcon>
                </Menu.Target>

                <Menu.Dropdown>
                  <Menu.Label>Game</Menu.Label>
                  <Menu.Item
                    leftSection={<UserX size={14} />}
                    onClick={leave}
                    color="red">
                    Leave
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            </Grid.Col>
          </Grid>
        </Paper>
        <Stack flex={1} align="center">
          <MainContent state={game.state} />
        </Stack>
      </Stack>
    </>
  );
}

function MainContent({ state }: { state?: GameStateDto }) {
  switch (state?.phase) {
    case "lobby":
    case "intro":
      return <Center h="100%">Waiting for the game to start...</Center>;
    case "game":
      switch (state.stepPhase) {
        case "ready":
          return (
            <Center flex={1}>
              <Title>Get ready!</Title>
            </Center>
          );
        case "running":
          switch (state.activeStep!.kind) {
            case "trip":
              return <TripContent />;
            case "question":
              return <QuestionsContent />;
            case "closest":
              return <ClosestContent />;
            case "music":
              return <Stack>3</Stack>;
          }
          return <p>Unknown step</p>;
        case "finished":
          return <p>RESULTS</p>;
      }

    case "gameover":
    default:
      return <div>Unknown phase</div>;
  }
}
