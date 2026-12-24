import { useEffect, useState } from "react";
import { GameProvider } from "../../lib/game/GameProvider";
import { useGame } from "../../lib/game/useGame";
import styles from "./PlayPage.module.css";

export default function PlayPage() {
  return (
    <>
      <GameProvider role="player">
        <PlayContent />
      </GameProvider>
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
      <div className="play-page">
        <h1>Play</h1>
      </div>
    </>
  );
}
