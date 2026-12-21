export type * from './events.ts'
export type * from './project.ts'

export const SERVER_PORT = 3001
export type GamePhase = "lobby" | "game" | "gameover"

export type Player = {
  id: string,
  name: string,
  score: number
}

export type GameStateDto = {
  phase: GamePhase,
  plan: GameStep[],
  currentStep: number,
  stepStartedAt: number;
  players: Player[],
}


export interface JingleStep {
  kind: "jingle";
  type: "intro" | "middle"
}
export interface TripStep {
  kind: "trip";
  destination: string;
  videoUrl: string;
  destinationCoords: string;
  clues: { points: number, text: string }[];
}
export interface QuestionStep {
  kind: "question";
  videoUrl?: string;
  questions: string[];
}
export interface ClosestStep {
  kind: "closest";
}
export interface MusicStep {
  kind: "music";
}

export type GameStep = JingleStep | TripStep | QuestionStep | ClosestStep | MusicStep;
export type GameStepKind = GameStep["kind"];

export interface JingleStepState { kind: "jingle"; startedAt: number }
export interface TripStepState { kind: "trip"; startedAt: number, anchor: number }
export interface QuestionStepState { kind: "question"; }
export interface ClosestStepState { kind: "closest"; }
export interface MusicStepState { kind: "music"; }

export type GameStepState = JingleStepState | TripStepState | QuestionStepState | ClosestStepState | MusicStepState;

export type ActiveStep = {
  [K in GameStepKind]: {
    kind: K;
    config: Extract<GameStep, { kind: K }>;
    state: Extract<GameStepState, { kind: K }>;
  };
}[GameStepKind];