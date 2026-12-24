import type { LonLat } from "./geo.ts";

export interface Question {
  img?: string;
  question: string;
  answer: string;
}

export interface GameStepBase {
  id: string;
  notes: string;
}

export interface JingleStep extends GameStepBase {
  kind: "jingle";
  type: "intro" | "middle";
}
export interface TripStep extends GameStepBase {
  kind: "trip";
  destination: string;
  videoUrl: string;
  destinationCoords: LonLat;
  clues: { points: number; text: string }[];

  lengthMs?: number;
}
export interface QuestionStep extends GameStepBase {
  kind: "question";
  videoUrl?: string;
  questions: Question[];
}
export interface ClosestStep extends GameStepBase {
  kind: "closest";
  locations: { mediaId: string; coords: LonLat }[];
}
export interface MusicStep extends GameStepBase {
  kind: "music";
  questions: Question[];
}

export type GameStep =
  | JingleStep
  | TripStep
  | QuestionStep
  | ClosestStep
  | MusicStep;

export type GameStepKind = GameStep["kind"];

export interface StepStateBase {
  state: "ready" | "running" | "finished";
}

export interface PlaybackState {
  isRunning: boolean;
  startedAt: number;
  anchor: number;
}

export interface JingleStepState extends StepStateBase {
  kind: "jingle";
  startedAt: number;
}
export interface TripStepState extends StepStateBase {
  kind: "trip";
  playback: PlaybackState;
}
export interface QuestionStepState extends StepStateBase {
  kind: "question";
  playback: PlaybackState;
}
export interface ClosestStepState extends StepStateBase {
  kind: "closest";
  index: number;
  round: "ready" | "playing" | "timeup" | "result";
  playback: PlaybackState;
}
export interface MusicStepState extends StepStateBase {
  kind: "music";
  playback: PlaybackState;
}

export type GameStepState =
  | JingleStepState
  | TripStepState
  | QuestionStepState
  | ClosestStepState
  | MusicStepState;

export type ActiveStep = {
  [K in GameStepKind]: {
    kind: K;
    config: Extract<GameStep, { kind: K }>;
    state: Extract<GameStepState, { kind: K }>;
  };
}[GameStepKind];

export type ActiveStepOf<K extends GameStepKind> = Extract<
  ActiveStep,
  { kind: K }
>;

export type PlayerStepMessage =
  | { kind: "trip"; type: "brake" }
  | { kind: "trip"; type: "guess"; answer: string };
