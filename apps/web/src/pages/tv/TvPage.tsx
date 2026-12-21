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

const theme = new Audio(themeUrl);

export default function TvPage() {
  return (
    <GameProvider>
      <TvContent />
    </GameProvider>
  );
}

function getContent(state?: GameStateDto) {
  switch (state?.phase) {
    case "lobby":
      return <TvLobby />;
    case "game":
      switch (state.plan[state.currentStep].kind) {
        case "jingle":
          return <TvIntro startedAt={state.stepStartedAt} />;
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
      <div className={styles.tvPage}>
        {showLights && <StageLights />}
        <div className={styles.content}>{getContent(game.state!)}</div>
        <div className={styles.players}>
          {game.state?.players.map((player) => (
            <div className={styles.player}>
              <Train score={player.score} />
              <span className={styles.name}>{player.name}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
