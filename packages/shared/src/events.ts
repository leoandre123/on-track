import type { GameStateDto, LoadedProject, ProjectInfo } from "./index.ts";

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
  "player:stepMessage": (stepId: string, msg: PlayerStepMessage) => void;

  //Host
  "host:start": () => void;
  "host:advance": () => void;
  "host:goto": (index: number) => void;
  "host:reset": (removePlayers: boolean) => void;
  "host:listProjects": (reply: (projects: ProjectInfo[]) => void) => void;
  "host:loadProject": (projectId: string) => void;
  "host:stepMessage": (stepId: string, msg: HostStepMessage) => void;
}

export type PlayerStepMessage =
  | { kind: "trip"; type: "brake" }
  | { kind: "trip"; type: "guess"; answer: string }
  | { kind: "questions"; type: "guess"; answers: string[] };

export type HostStepMessage =
  | { kind: "trip"; type: "pause" }
  | { kind: "trip"; type: "resume" }
  | { kind: "trip"; type: "startClue"; index: number }
  | { kind: "trip"; type: "markAnswer"; playerId: string; correct: boolean }
  | {
      kind: "question";
      type: "markAnswer";
      playerId: string;
      qIdx: number;
      correct: boolean;
    };
