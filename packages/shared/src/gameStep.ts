import type { LonLat } from "./geo.ts";
import type { PlaybackState } from "./playback.ts";

export interface Question {
  img?: string;
  question: string;
  answer: string;
}

export interface GameStepBase {
  id: string;
  notes: string;
}

export type TripClue = { points: number; text: string };
export interface TripStep extends GameStepBase {
  kind: "trip";
  destination: string;
  videoUrl: string;
  destinationCoords: LonLat;
  clues: TripClue[];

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

export type GameStep = TripStep | QuestionStep | ClosestStep | MusicStep;

export type GameStepKind = GameStep["kind"];

export type TripAnswer = {
  answer: string;
  atMs: number;
  points: number;
  accepted?: boolean;
};

export type QuestionsAnswer = {
  kind: "normal";
  answer: string;
  accepted: boolean;
};

export interface TripStepState {
  kind: "trip";
  tripPhase: "trip" | "finished";
  playback: PlaybackState;
  answers: Record<string, TripAnswer>;
}
export interface QuestionStepState {
  kind: "question";
  playback: PlaybackState;
  answers: Record<string, QuestionsAnswer[]>;
}
export interface ClosestStepState {
  kind: "closest";
  index: number;
  round: "ready" | "playing" | "timeup" | "result";
  playback: PlaybackState;
}
export interface MusicStepState {
  kind: "music";
  playback: PlaybackState;
}

export type GameStepState =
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
