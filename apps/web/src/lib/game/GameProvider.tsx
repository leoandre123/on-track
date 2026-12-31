import { useEffect, useState, type ReactNode } from "react";
import type { GameStateDto, LoadedProject } from "@on-track/shared";
import { socket } from "./socket";
import { GameContext } from "./useGame";

const PLAYER_ID_KEY = "on-track:playerId";

type Props = { role: "host" | "tv" | "player"; children: ReactNode };

export function GameProvider({ role, children }: Props) {
  const [connected, setConnected] = useState<boolean>(false);
  const [state, setState] = useState<GameStateDto>();
  const [project, setProject] = useState<LoadedProject>();
  const [playerId, setPlayerId] = useState(
    () => localStorage.getItem(PLAYER_ID_KEY) ?? undefined,
  );
  // const [joined, setJoined] = useState<boolean>(false);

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
    }

    socket.auth = (cb) =>
      cb({ role, playerId: localStorage.getItem(PLAYER_ID_KEY) ?? undefined });
    socket.on("connect", onConnect);
    socket.on("lobby:joined", onJoined);
    socket.on("game:state", setState);
    socket.on("game:project", setProject);
    socket.on("disconnect", () => {
      setConnected(false);
    });
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("lobby:joined", onJoined);
      socket.off("game:state", setState);
      socket.off("game:project");
      socket.off("disconnect");

      socket.disconnect();
    };
  }, []);

  const currentPlayer = state?.players.find((p) => p.id === playerId);
  const joined = currentPlayer !== undefined;

  return (
    <GameContext.Provider
      value={{
        connected,
        joined,
        state,
        playerId,
        currentPlayer,
        socket,
        project,
      }}>
      {children}
    </GameContext.Provider>
  );
}
