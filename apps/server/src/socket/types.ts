import type {
  ClientToServerEvents,
  Role,
  ServerToClientEvents,
} from "@on-track/shared";
import type { Server, Socket } from "socket.io";

export type SocketData = {
  role: Role;
  playerId?: string;
};

export type GameSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  {},
  SocketData
>;
export type GameServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  {},
  SocketData
>;
