import type { GameStep } from "./gameStep.ts";

export interface ProjectInfo {
  name: string;
  id: string;
}

export interface ProjectSettings {
  name: string;
}

export interface Project {
  settings: ProjectSettings;
  plan: GameStep[];
}

export interface LoadedProject extends Project {
  id: string;
}
