import {
  INTRO_DURATION_MS,
  type ActiveStep,
  type ClientToServerEvents,
  type GamePhase,
  type GameStateDto,
  type LoadedProject,
  type Player,
  type ServerToClientEvents,
} from "@on-track/shared";
import { randomUUID } from "crypto";
import type { Server } from "socket.io";
import { loadProject } from "../project";
import { getSettingsValue, setSettingsValue } from "../settings";

export class Game {
  constructor(server: Server<ClientToServerEvents, ServerToClientEvents>) {
    this.server = server;

    getSettingsValue("projectId").then((id) => {
      id && this.load(id);
    });
  }

  projectId?: string;
  phase: GamePhase = "lobby";
  project?: LoadedProject;
  activeStep?: ActiveStep;
  currentStep = 0;
  stepStartedAt = 0;
  players: Player[] = [];
  server: Server<ClientToServerEvents, ServerToClientEvents>;

  timer?: NodeJS.Timeout;

  async load(projectId: string) {
    this.projectId = projectId;
    this.project = (await loadProject(projectId)) ?? undefined;
    setSettingsValue("projectId", projectId);
    this.broadcastState();
  }

  start() {
    if (this.phase != "lobby") {
      throw new Error("The game has already started");
    }
    this.phase = "intro";
    this.stepStartedAt = Date.now();
    this.timer = setTimeout(() => this.onIntroDone(), INTRO_DURATION_MS);
    this.broadcastState();
  }

  onIntroDone() {
    if (this.phase !== "intro") return;
    clearTimeout(this.timer);
    this.phase = "game";
    this.gotoStep(0);
  }

  advance() {
    if (!this.project) return;

    if (this.currentStep >= this.project.plan.length - 1) {
      this.phase = "gameover";
      this.broadcastState();
    } else {
      this.gotoStep(this.currentStep + 1);
    }
  }

  gotoStep(index: number) {
    this.currentStep = index;
    this.stepStartedAt = Date.now();

    this.broadcastState();
  }

  startStep() {
    if (!this.activeStep) return;
    this.activeStep.state.state = "running";

    this.broadcastState();
  }

  reset(removePlayers: boolean) {
    this.phase = "lobby";
    this.currentStep = -1;

    if (removePlayers) {
      this.players = [];
    } else {
      this.players.forEach((x) => (x.score = 0));
    }
    this.broadcastState();
  }

  addPlayer(name: string, playerId?: string): string {
    let player: Player | undefined;

    if (!playerId || !(player = this.players.find((p) => p.id === playerId))) {
      player = {
        id: randomUUID(),
        name: name,
        score: 0,
      };
      this.players.push(player);
    }

    this.broadcastState();
    return player.id;
  }

  removePlayer(playerId: string) {
    this.players = this.players.filter((x) => x.id != playerId);
    this.broadcastState();
  }

  getState(): GameStateDto {
    return {
      //projectId: this.projectId,
      currentStep: this.currentStep,
      phase: this.phase,
      //plan: this.project?.plan ?? [],
      //project: this.project,
      players: this.players,
      stepStartedAt: this.stepStartedAt,
      activeStep: this.activeStep,
    };
  }

  broadcastState() {
    this.server.emit("game:state", this.getState());
  }
}
