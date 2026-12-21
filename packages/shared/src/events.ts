import type { GameStateDto } from './index.ts'

export interface ServerToClientEvents {
    //LOBBY
    "lobby:joined": (playerId: string) => void,

    //GAME
    "game:state": (state: GameStateDto) => void,
    "error": (message: string) => void,
}

export interface ClientToServerEvents {
    //LOBBY
    "lobby:join": (name: string, playerId: string | null) => void,
    "lobby:leave": () => void,
    "lobby:checkPlayer": (playerId: string, reply: (exists: boolean, name?: string) => void) => void

    //Host
    "host:start": () => void;
    "host:advance": () => void;
    "host:goto": (index: number) => void;
    "host:reset": (removePlayers: boolean) => void;
}