import { io, type Socket } from 'socket.io-client'
import type { ServerToClientEvents, ClientToServerEvents } from '@on-track/shared'

export type GameSocket = Socket<ServerToClientEvents, ClientToServerEvents>
export const socket: GameSocket = io({ autoConnect: false })