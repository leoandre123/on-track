import type { Game } from "../game/game";
import type { GameSocket } from "./types";

export function registerLobbyHandlers(socket: GameSocket, game: Game) {
    socket.on("lobby:join", (name: string, playerId: string | null) => {
        const id = game.addPlayer(name, playerId ?? undefined);
        socket.data.playerId = id;
        socket.emit("lobby:joined", id);
    });
    socket.on("lobby:leave", () => { game.removePlayer(socket.data.playerId); });

    socket.on("lobby:checkPlayer", (playerId, reply) => {
        const player = game.players.find(x => x.id == playerId);
        reply(player != undefined, player?.name);
    });
}
