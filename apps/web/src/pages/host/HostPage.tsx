import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import GameStep, { JingleStep, LobbyStep } from "./components/GameStep";
import {
  AppShell,
  Box,
  Button,
  Divider,
  Group,
  MantineProvider,
  Stack,
  Text,
} from "@mantine/core";
import PlayerCard from "@/pages/host/components/PlayerCard";
import LobbyContent from "@/pages/host/LobbyContent";
import type { GameStepKind } from "@on-track/shared";
import TripContent from "@/pages/host/steps/TripContent";
import { ModalsProvider } from "@mantine/modals";
import QuestionsContent from "@/pages/host/steps/QuestionsContent";
import ClosestContent from "./steps/ClosestContent";

export default function HostPage() {
  return (
    <>
      <MantineProvider forceColorScheme="dark">
        <ModalsProvider>
          <GameProvider role="host">
            <HostContent />
          </GameProvider>
        </ModalsProvider>
      </MantineProvider>
    </>
  );
}

export function HostContent() {
  const game = useGame();

  function advance() {
    game.socket.emit("host:advance");
  }
  function resetGame() {
    if (confirm("Are you sure you want to reset this game?")) {
      game.socket.emit("host:reset", confirm("Remove players?"));
    }
  }
  function goto(index: number) {
    if (confirm("Are you sure?")) {
      game.socket.emit("host:goto", index);
    }
  }

  function addScore(playerId: string, pts: number) {
    game.socket.emit("host:addScore", playerId, pts);
  }

  if (!game.connected || !game.state) {
    return <p>NO CONNECTION</p>;
  }

  return (
    <AppShell
      navbar={{ width: 280, breakpoint: "sm" }}
      aside={{ width: 320, breakpoint: "md" }}
      padding="md">
      <AppShell.Navbar p="md">
        {game.project && (
          <Stack h="100%">
            <h3>Plan</h3>
            <h4>Phase: {game.state.phase}</h4>
            <Box
              style={{
                overflowY: "auto",
                flex: 1,
                minHeight: 0,
                scrollbarWidth: "thin",
              }}>
              <Stack>
                <LobbyStep
                  active={game.state.phase == "lobby"}
                  onClick={() => {}}
                />
                <JingleStep
                  startedAt={game.state.stepStartedAt}
                  active={game.state.phase == "lobby"}
                  onClick={() => {}}
                />
                <Divider />
                {game.project.plan.map((step, i) => (
                  <GameStep
                    step={step}
                    startedAt={game.state!.stepStartedAt}
                    active={
                      game.state?.phase == "game" &&
                      i == game.state!.currentStep
                    }
                    onClick={() => goto(i)}
                  />
                ))}
                <Divider />
                <LobbyStep
                  active={game.state.phase == "lobby"}
                  onClick={() => {}}
                />
              </Stack>
            </Box>
            <Button color="red" onClick={resetGame}>
              Reset
            </Button>
          </Stack>
        )}
      </AppShell.Navbar>
      <AppShell.Main
        display="flex"
        style={{ flexDirection: "column", gap: "1rem" }}>
        {game.state?.phase == "lobby" && <LobbyContent />}
        {game.state?.phase == "game" && (
          <>
            <Group>
              <Text>State: {game.state.stepPhase}</Text>
            </Group>
            <Divider />
            <Box flex={1}>
              <GameContent kind={game.state.activeStep!.kind} />
            </Box>
          </>
        )}
        <Button onClick={advance}>Advance</Button>
      </AppShell.Main>
      <AppShell.Aside p="md">
        <h3>Players</h3>
        <Stack>
          {game.state.players.map((p) => (
            <PlayerCard
              player={p}
              onKick={() => {}}
              onAddScore={(pts) => addScore(p.id, pts)}
            />
          ))}
        </Stack>
      </AppShell.Aside>
    </AppShell>
  );
}

function GameContent({ kind }: { kind: GameStepKind }) {
  switch (kind) {
    case "trip":
      return <TripContent />;
    case "question":
      return <QuestionsContent />;
    case "closest":
      return <ClosestContent />;
    case "music":
      return <p>??????</p>;
  }
}
