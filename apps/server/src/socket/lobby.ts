import type { Game } from "../game/game";
import type { GameSocket } from "./types";

export function registerLobbyHandlers(socket: GameSocket, game: Game) {
  socket.on("player:join", (name: string, playerId?: string) => {
    const id = game.addPlayer(name, playerId ?? undefined);
    socket.data.playerId = id;
    socket.emit("lobby:joined", id);
  });
  socket.on("player:leave", () => {
    if (socket.data.playerId) game.removePlayer(socket.data.playerId);
  });

  socket.on("player:checkPlayer", (playerId, reply) => {
    const player = game.players.find((x) => x.id == playerId);
    reply(player != undefined, player?.name);
  });
  socket.on("player:stepMessage", (stepId, msg) => {
    if (socket.data.playerId)
      game.playerMessage(stepId, socket.data.playerId, msg);
    else console.warn("no player id");
  });
}
