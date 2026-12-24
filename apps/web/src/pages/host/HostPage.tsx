import styles from "./HostPage.module.css";
import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import GameStep from "./components/GameStep";
import type { Player } from "@on-track/shared";
import { AppShell, Box, Button, MantineProvider, Stack } from "@mantine/core";
import PlayerCard from "@/pages/host/components/PlayerCard";
import LobbyContent from "@/pages/host/LobbyContent";

export default function HostPage() {
  return (
    <>
      <MantineProvider forceColorScheme="dark">
        <GameProvider role="host">
          <HostContent />
        </GameProvider>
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

  if (!game.connected || !game.state) {
    return <p>NO CONNECTION</p>;
  }

  return (
    <AppShell
      navbar={{ width: 280, breakpoint: "sm" }}
      aside={{ width: 320, breakpoint: "md" }}
      padding="md"
    >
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
              }}
            >
              <Stack>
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
              </Stack>
            </Box>
            <Button color="red" onClick={resetGame}>
              Reset
            </Button>
          </Stack>
        )}
      </AppShell.Navbar>
      <AppShell.Main display="flex" style={{ flexDirection: "column" }}>
        {game.state?.phase == "lobby" && <LobbyContent />}
      </AppShell.Main>
      <AppShell.Aside p="md">
        <h3>Players</h3>
        <div className={styles.players}>
          {game.state.players.map((p) => (
            <PlayerCard player={p} />
          ))}
        </div>
      </AppShell.Aside>
    </AppShell>
  );
}
