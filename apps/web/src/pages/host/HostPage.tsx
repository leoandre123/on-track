import styles from "./HostPage.module.css";
import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import GameStep from "./components/GameStep";
import type { Player } from "@on-track/shared";

export default function HostPage() {
  return (
    <>
      <GameProvider>
        <HostContent />
      </GameProvider>
    </>
  );
}

function PlayerCard(player: Player) {
  return (
    <div className={styles.player}>
      <div className={styles.playerName}>{player.name}</div>
      <div className={styles.playerScore}>{player.score}</div>
    </div>
  );
}

export function HostContent() {
  const game = useGame();

  function startGame() {
    game.socket.emit("host:start");
  }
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
    <div className={styles.host}>
      <div className={styles.sidePanel}>
        <h3>Plan</h3>
        <div className={styles.stepper}>
          {game.state.plan.map((step, i) => (
            <GameStep
              step={step}
              startedAt={game.state!.stepStartedAt}
              active={i == game.state!.currentStep}
              onClick={() => goto(i)}
            />
          ))}
        </div>
      </div>

      <div className={styles.main}>
        <h1>Host</h1>
        <div className={styles.content}></div>
        <div className={styles.buttons}>
          <button className="danger" onClick={resetGame}>
            Reset game
          </button>
          {game.state.phase == "lobby" && (
            <button onClick={startGame}>Start Game</button>
          )}
          {game.state.phase == "game" && (
            <button onClick={advance}>Advance</button>
          )}
        </div>
      </div>
      <div className={styles.sidePanel}>
        <h3>Players</h3>
        <div className={styles.players}>
          {game.state.players.map((p) => PlayerCard(p))}
        </div>
      </div>
    </div>
  );
}
