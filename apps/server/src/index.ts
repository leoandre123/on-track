import { Server } from "socket.io";
import { createServer } from "http";
import { ROLES, SERVER_PORT } from "@on-track/shared";
import { Game } from "./game/game";
import { registerLobbyHandlers } from "./socket/lobby";
import type { GameServer, GameSocket } from "./socket/types";
import { registerHostHandlers } from "./socket/host";
import express from "express";
import { setupEditorApi } from "./editor";
import { setupMediaApi } from "./media";
import { setupAvatarApi } from "./api/avatar";

export const app = express();
app.use(express.json({ limit: "5mb" }));

setupEditorApi(app);

const httpServer = createServer(app);
const io: GameServer = new Server(httpServer);
const game = new Game(io);

setupMediaApi(app, game);
setupAvatarApi(app, game);

io.use((socket, next) => {
  const role = socket.handshake.auth?.role;
  if (!ROLES.includes(role)) return next(new Error("invalid role"));
  socket.data.role = role;
  next();
});

io.on("connection", (socket: GameSocket) => {
  const { role } = socket.data;

  console.log(`Client connected: ${socket.id} (${role})`);

  switch (role) {
    case "host":
      registerHostHandlers(socket, game);
      socket.emit("game:project", game.project);
      break;
    case "tv":
      break;
    case "player":
      registerLobbyHandlers(socket, game);
      break;
  }

  socket.emit("game:state", game.getState());
});

httpServer.listen(SERVER_PORT, () => {
  console.log(`Server listening on http://localhost:${SERVER_PORT}`);
});
