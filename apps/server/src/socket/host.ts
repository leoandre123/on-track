import type { Game } from "../game/game";
import type { GameSocket } from "./types";

export function registerHostHandlers(socket: GameSocket, game: Game) {
    socket.on("host:start", () => { game.start() });
    socket.on("host:advance", () => { game.advance() });
    socket.on("host:goto", (index: number) => { game.startStep(index) });
    socket.on("host:reset", (removePlayers: boolean) => { game.reset(removePlayers) });
}
