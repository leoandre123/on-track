import { useEffect, useState, type ReactNode } from "react";
import type { GameStateDto } from "@on-track/shared";
import { socket } from "./socket";
import { GameContext } from "./useGame";

const PLAYER_ID_KEY = "on-track:playerId";

type Props = { children: ReactNode };

export function GameProvider({ children }: Props) {
  const [connected, setConnected] = useState<boolean>(false);
  const [state, setState] = useState<GameStateDto | null>(null);
  const [playerId, setPlayerId] = useState(() =>
    localStorage.getItem(PLAYER_ID_KEY),
  );
  const [joined, setJoined] = useState<boolean>(false);

  useEffect(() => {
    function onConnect() {
      setConnected(true);
    }

    function onJoined(playerId: string) {
      if (!playerId) {
        console.warn("Opps");
        return;
      }
      localStorage.setItem(PLAYER_ID_KEY, playerId);
      setPlayerId(playerId);
      setJoined(true);
    }

    socket.on("connect", onConnect);
    socket.on("lobby:joined", onJoined);
    socket.on("game:state", setState);
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("lobby:joined", onJoined);
      socket.off("game:state", setState);
      socket.disconnect();
    };
  }, []);

  const currentPlayer = state?.players.find((p) => p.id === playerId) ?? null;

  return (
    <GameContext.Provider
      value={{
        connected,
        joined,
        state,
        playerId,
        currentPlayer,
        socket,
      }}>
      {children}
    </GameContext.Provider>
  );
}
