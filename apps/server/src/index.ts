import { Server } from "socket.io"
import { createServer } from 'http';
import { SERVER_PORT, type ClientToServerEvents, type ServerToClientEvents } from '@on-track/shared'
import { Game } from './game/game';
import { registerLobbyHandlers } from './socket/lobby';
import type { GameSocket } from './socket/types';
import { registerHostHandlers } from "./socket/host";
import express from "express";
import { setupEditorApi } from "./editor";

export const app = express();
app.use(express.json({ limit: "5mb" }));

setupEditorApi(app);

const httpServer = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer);
const game = new Game(io);

httpServer.listen(SERVER_PORT, () => {
  console.log(`Server listening on http://localhost:${SERVER_PORT}`);
});

io.on("connection", (socket: GameSocket) => {
  console.log(`Client connected: ${socket.id}`);
  registerLobbyHandlers(socket, game);
  registerHostHandlers(socket, game);
  socket.emit("game:state", game.getState());
});





