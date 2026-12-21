import type { ClientToServerEvents, ServerToClientEvents } from "@on-track/shared";
import type { Socket } from "socket.io";

export type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>