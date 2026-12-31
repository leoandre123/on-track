import type { ActiveStep } from "./gameStep.ts";
import type { Project } from "./project.ts";

export * from "./events.ts";
export * from "./project.ts";
export * from "./gameStep.ts";
export * from "./geo.ts";
export * from "./media.ts";
export * from "./config.ts";
export * from "./playback.ts";
export * from "./trip.ts";

export const SERVER_PORT = 3001;
export type GamePhase = "lobby" | "intro" | "game" | "gameover";
export type StepPhase = "ready" | "running" | "finished";

export type Player = {
  id: string;
  name: string;
  score: number;
  avatarUrl?: string;
};

export type ProjectDto = {
  projectId: string;
  project: Project;
};

export type GameStateDto = {
  phase: GamePhase;
  activeStep?: ActiveStep;
  stepPhase: StepPhase;
  currentStep: number;
  stepStartedAt: number;
  players: Player[];
};

export const ROLES = ["host", "tv", "player"] as const;
export type Role = (typeof ROLES)[number];

export type HandshakeAuth = { role: Role };
