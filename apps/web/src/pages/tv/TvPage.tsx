import type { GameStateDto } from "@on-track/shared";
import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import TvLobby from "./TvLobby";
import styles from "./TvPage.module.css";
import Train from "./components/Train";
import TvIntro from "./components/TvJingle";
import { Fullscreen } from "@/components/layout/Fullscreen";
import { Center, Group, Stack } from "@/components/layout/Flex";
import { useSoundUnlocked } from "@/lib/useSoundUnlocked";
import TvTrip from "@/pages/tv/TvTrip";
import { MantineProvider } from "@mantine/core";
import TvTitle from "@/pages/tv/components/TvTitle";
import { AnimatePresence, motion } from "motion/react";

//const theme = new Audio(themeUrl);

export default function TvPage() {
  return (
    <MantineProvider forceColorScheme="dark">
      <GameProvider role="tv">
        <TvContent />
      </GameProvider>
    </MantineProvider>
  );
}

export function TvContent() {
  const game = useGame();
  //const [showLights, setShowLights] = useState(false);
  const soundOk = useSoundUnlocked();

  //function playTheme() {
  //  setShowLights(true);
  //
  //  theme.onended = () => {
  //    setShowLights(false);
  //    theme.onended = null;
  //  };
  //  theme.play();
  //}
  //
  if (!soundOk) {
    return (
      <div
        className={styles.unlock}
        onClick={() => document.documentElement.requestFullscreen?.()}
      >
        Click to start
      </div>
    );
  }

  return (
    <>
      <Fullscreen className={styles.tvPage}>
        {/*showLights && <StageLights />*/}
        <Stack style={{ width: "100%", height: "100%" }}>
          <Center className={styles.content} style={{ flex: 1 }}>
            <MainContent state={game.state} />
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

function MainContent({ state }: { state?: GameStateDto }) {
  switch (state?.phase) {
    case "lobby":
      return (
        <AnimatePresence>
          <motion.div
            key="lobby"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <TvLobby />
          </motion.div>
        </AnimatePresence>
      );
    case "intro":
      return <TvIntro startedAt={state.stepStartedAt} />;
    case "game":
      switch (state.stepPhase) {
        case "ready":
          return <TvTitle>{state.activeStep!.kind.toUpperCase()}</TvTitle>;
        case "running":
          switch (state.activeStep!.kind) {
            case "trip":
              return <TvTrip />;
            case "question":
            case "closest":
            case "music":
          }
          return <div>Unknown step</div>;
        case "finished":
          return <p>RESULTS</p>;
      }

    case "gameover":
    default:
      return <div>Unknown phase</div>;
  }
}
