import type { GameStateDto } from "@on-track/shared";
import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import TvLobby from "./TvLobby";
import styles from "./TvPage.module.css";
import Train from "./components/Train";
import TvIntro from "./components/TvJingle";
import { Fullscreen } from "@/components/layout/Fullscreen";
import { useSoundUnlocked } from "@/lib/useSoundUnlocked";
import TvTrip from "@/pages/tv/TvTrip";
import { Group, MantineProvider, Stack } from "@mantine/core";
import TvTitle from "@/pages/tv/components/TvTitle";
import { AnimatePresence, motion } from "motion/react";
import { theme } from "@/core/theme";
import TvQuestionsContent from "./steps/TvQuestionsContent";
import TvClosestContent from "./steps/TvClosestContent";

export default function TvPage() {
  return (
    <MantineProvider theme={theme} forceColorScheme="dark">
      <GameProvider role="tv">
        <TvContent />
      </GameProvider>
    </MantineProvider>
  );
}

export function TvContent() {
  const game = useGame();
  const soundOk = useSoundUnlocked();

  if (!soundOk) {
    return (
      <div
        className={styles.unlock}
        onClick={() => document.documentElement.requestFullscreen?.()}>
        Click to start
      </div>
    );
  }

  return (
    <>
      <Fullscreen className={styles.tvPage}>
        {/*showLights && <StageLights />*/}
        <Stack w="100%" h="100%" gap={0}>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${game.state?.phase}-${game.state?.currentStep}-${game.state?.stepPhase}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flex: 1,
                minHeight: 0,
                position: "relative",
              }}>
              <MainContent state={game.state} />
            </motion.div>
          </AnimatePresence>
          <Group
            justify="center"
            wrap="nowrap"
            className={styles.players}
            style={{ "--count": game.state?.players.length ?? 1 }}
            mod={{
              results:
                game.state?.phase == "game" &&
                game.state?.stepPhase == "finished",
            }}>
            {game.state?.players.map((player) => (
              <Stack
                key={player.id}
                align="center"
                gap={0}
                className={styles.player}>
                <Train score={player.score} imgUrl={player.avatarUrl} />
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
      return <TvLobby />;
    case "intro":
      return <TvIntro startedAt={state.stepStartedAt} />;
    case "game":
      switch (state.stepPhase) {
        case "ready":
          return <TvTitle>{state.activeStep!.kind.toUpperCase()}</TvTitle>;
        case "running": {
          // Passed as a prop so a screen that is fading out keeps its own step
          const step = state.activeStep!;
          switch (step.kind) {
            case "trip":
              return <TvTrip step={step} />;
            case "question":
              return <TvQuestionsContent step={step} />;
            case "closest":
              return <TvClosestContent step={step} />;
          }
          return <div>Unknown step</div>;
        }
        case "finished":
          return <p className={styles.resultsTitle}>RESULTS</p>;
      }

    case "gameover":
    default:
      return <div>Unknown phase</div>;
  }
}
