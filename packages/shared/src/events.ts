import type {
  GameStateDto,
  LoadedProject,
  PlayerStepMessage,
  Project,
  ProjectInfo,
} from "./index.ts";

export interface ServerToClientEvents {
  //LOBBY
  "lobby:joined": (playerId: string) => void;

  //GAME
  "game:state": (state: GameStateDto) => void;
  "game:project": (state: LoadedProject | undefined) => void;

  error: (message: string) => void;
}

export interface ClientToServerEvents {
  //LOBBY
  "player:join": (name: string, playerId?: string) => void;
  "player:leave": () => void;
  "player:checkPlayer": (
    playerId: string,
    reply: (exists: boolean, name?: string) => void,
  ) => void;
  "player:stepMessage": (msg: PlayerStepMessage) => void;

  //Host
  "host:start": () => void;
  "host:advance": () => void;
  "host:goto": (index: number) => void;
  "host:reset": (removePlayers: boolean) => void;
  "host:listProjects": (reply: (projects: ProjectInfo[]) => void) => void;
  "host:loadProject": (projectId: string) => void;
}
