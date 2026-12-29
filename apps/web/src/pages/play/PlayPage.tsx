import { useEffect, useState } from "react";
import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import styles from "./PlayPage.module.css";
import { Box, Group, MantineProvider, Paper, Stack, Text } from "@mantine/core";
import type { GameStepKind } from "@on-track/shared";
import TripContent from "@/pages/play/steps/TripContent";
import QuestionsContent from "@/pages/play/steps/QuestionsContent";

export default function PlayPage() {
  return (
    <>
      <MantineProvider forceColorScheme="dark">
        <GameProvider role="player">
          <PlayContent />
        </GameProvider>
      </MantineProvider>
    </>
  );
}

export function PlayContent() {
  const game = useGame();

  const [name, setName] = useState("");
  const [canRejoin, setCanRejoin] = useState(false);
  const [rejoinName, setRejoinName] = useState<string | undefined>();

  function joinLobby() {
    game.socket.emit("player:join", name);
  }
  function rejoin() {
    game.socket.emit("player:join", "[rejoin]", game.playerId);
  }

  useEffect(() => {
    if (!game.playerId) return;
    game.socket.emit("player:checkPlayer", game.playerId, (exists, name) => {
      if (exists) {
        setCanRejoin(true);
        setRejoinName(name);
      }
    });
  }, [game.playerId, game.socket]);

  if (!game.joined) {
    return (
      <div className={`fullscreen ${styles.joinPage}`}>
        <div className={styles.joinDialog}>
          <h2>Join Lobby</h2>
          <input
            className={styles.nameField}
            value={name}
            onChange={(e) => setName(e.target.value)}
          ></input>
          <button
            className={styles.joinButton}
            onClick={joinLobby}
            disabled={name.length == 0}
          >
            {name.length == 0 ? "Enter a name" : `Join as ${name}`}
          </button>
          <p>{game.playerId}</p>
        </div>
        {canRejoin && (
          <div className={`fullscreen center-content ${styles.rejoinWrapper}`}>
            <div className={styles.rejoinDialog}>
              <p>Rejoin as {rejoinName}?</p>
              <div className={styles.rejoinButtons}>
                <button
                  className="danger"
                  onClick={() => {
                    setCanRejoin(false);
                  }}
                >
                  No
                </button>
                <button className="primary" onClick={rejoin}>
                  Yes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <Stack h="100dvh">
        <Paper
          shadow="sm"
          bg="var(--mantine-color-default)"
          h="4rem"
          bdrs={0}
          p="sm"
        >
          <Group h="100%">
            <Text>{game.currentPlayer?.name}</Text>
            {game.state?.phase == "game" && (
              <Text>({game.state.activeStep?.kind})</Text>
            )}
            <Box flex={1} />
            <Text>{game.currentPlayer?.score}</Text>
          </Group>
        </Paper>
        <Box flex={1}>
          {game.state?.phase == "game" && (
            <StepContent kind={game.state.activeStep!.kind} />
          )}
        </Box>
      </Stack>
    </>
  );
}

function StepContent({ kind }: { kind: GameStepKind }) {
  switch (kind) {
    case "trip":
      return <TripContent />;
    case "question":
      return <QuestionsContent />;
    case "closest":
      return <Stack>2</Stack>;
    case "music":
      return <Stack>3</Stack>;
  }
}
