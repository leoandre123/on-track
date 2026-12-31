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
export type Media =
  | { type: "IMAGE"; file: string }
  | { type: "AUDIO"; file: string; durationMs: number }
  | { type: "VIDEO"; file: string; durationMs: number };

export interface TripStep extends GameStepBase {
  kind: "trip";
  destination: string;
  destinationCoords: LonLat;


  source?: string;
  sourceCoords?: LonLat;

  videoUrl: string;
  clues: TripClue[];
  lengthMs?: number;
}
export interface QuestionStep extends GameStepBase {
  kind: "question";
  media?: Media;
  questions: Question[];
}

export type ClosestLocation = {
  location?: string;
  mediaId: string;
  coords: LonLat
}
export interface ClosestStep extends GameStepBase {
  kind: "closest";
  locations: ClosestLocation[];
  timePerLocationMs?: number;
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
  questionsPhase: "media" | "questions";
  answers: Record<string, QuestionsAnswer[]>;
}
export interface ClosestStepState {
  kind: "closest";
  index: number;
  round: "playing" | "timeup" | "result";
  roundStartedAtMs: number;

  points: Record<string, number>; // points given in the current round
  playerPositions: Record<string, LonLat>;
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
