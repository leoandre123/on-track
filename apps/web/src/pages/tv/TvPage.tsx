import type { GamePhase, GameStateDto } from "@on-track/shared";
import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import TvLobby from "./TvLobby";
import styles from "./TvPage.module.css";
import { useState } from "react";
import StageLights from "./components/StageLights";
import Train from "./components/Train";
import themeUrl from "../../assets/theme.mp3";
import TvIntro from "./components/TvJingle";
import { Fullscreen } from "@/components/layout/Fullscreen";
import { Center, Group, Stack } from "@/components/layout/Flex";

const theme = new Audio(themeUrl);

export default function TvPage() {
  return (
    <GameProvider role="tv">
      <TvContent />
    </GameProvider>
  );
}

function getContent(state?: GameStateDto) {
  switch (state?.phase) {
    case "lobby":
      return <TvLobby />;
    case "intro":
      return <TvIntro startedAt={state.stepStartedAt} />;
    case "game":
      switch (state.activeStep!.kind) {
        case "jingle":
        case "trip":
        case "question":
        case "closest":
        case "music":
      }
      return <div>Unknown step</div>;
    case "gameover":
    default:
      return <div>Unknown phase</div>;
  }
}

export function TvContent() {
  const game = useGame();

  const [showLights, setShowLights] = useState(false);

  function playTheme() {
    setShowLights(true);

    theme.onended = () => {
      setShowLights(false);
      theme.onended = null;
    };
    theme.play();
  }

  return (
    <>
      <Fullscreen className={styles.tvPage}>
        {showLights && <StageLights />}
        <Stack style={{ width: "100%", height: "100%" }}>
          <Center className={styles.content} style={{ flex: 1 }}>
            {getContent(game.state!)}
          </Center>
          <Group justify="center" align="stretch" className={styles.players}>
            {game.state?.players.map((player) => (
              <Stack align="center">
                <Train score={player.score} />
                <span className={styles.playerName}>{player.name}</span>
              </Stack>
            ))}
          </Group>
        </Stack>
      </Fullscreen>
    </>
  );
}
