import type { GameStep } from ".";

export interface ProjectInfo {
    name: string;
    id: string;
}

export interface ProjectSettings {
    name: string;
}

export interface Project {
    settings: ProjectSettings;
    plan: GameStep[]
}