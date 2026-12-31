import type { Game } from "../game/game";
import type { GameSocket } from "./types";

export function registerLobbyHandlers(socket: GameSocket, game: Game) {

  const savedId = socket.handshake.auth.playerId;
  if (game.players.some((p) => p.id === savedId)) socket.data.playerId = savedId;

  socket.on("player:join", (name: string, playerId?: string) => {
    const current = game.players.find((p) => p.id === socket.data.playerId);

    const id = current?.id ?? game.addPlayer(name, playerId ?? undefined);
    socket.data.playerId = id;
    socket.emit("lobby:joined", id);
  });
  socket.on("player:leave", () => {
    if (socket.data.playerId) game.removePlayer(socket.data.playerId);
    socket.data.playerId = undefined;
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
