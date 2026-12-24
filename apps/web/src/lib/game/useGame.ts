import { createContext, useContext } from "react";
import type { GameStateDto, LoadedProject, Player } from "@on-track/shared";
import type { GameSocket } from "./socket";

export type GameContextValue = {
  connected: boolean;
  joined: boolean;
  project?: LoadedProject;
  state?: GameStateDto;
  playerId?: string;
  currentPlayer?: Player;
  socket: GameSocket;
};

export const GameContext = createContext<GameContextValue | undefined>(
  undefined,
);

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (!value) throw new Error("useGame must be used inside <GameProvider>");
  return value;
}
