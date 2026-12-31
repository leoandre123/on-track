import {
  INTRO_DURATION_MS,
  type ClientToServerEvents,
  type GamePhase,
  type GameStateDto,
  type HostStepMessage,
  type LoadedProject,
  type Player,
  type PlayerStepMessage,
  type ServerToClientEvents,
} from "@on-track/shared";
import { randomUUID } from "crypto";
import type { Server } from "socket.io";
import { loadProject } from "../project";
import { getSettingsValue, setSettingsValue } from "../settings";
import { createStepController, type AnyStepController } from "./controllers";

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
  stepPhase: "ready" | "running" | "finished" = "ready";
  activeController?: AnyStepController;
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
    this.timer = undefined;
    this.phase = "game";
    this.gotoStep(0);
  }

  advance() {
    if (!this.project) return;

    switch (this.phase) {
      case "lobby": this.start(); break;
      case "intro": this.onIntroDone(); break;
      case "game":
        switch (this.stepPhase) {
          case "ready":
            this.stepPhase = "running";
            this.activeController?.start();
            break;
          case "running":
            this.activeController?.next();
            break;
          case "finished":
            if (this.currentStep >= this.project?.plan.length - 1) {
              this.onGameOver();
            } else {
              this.gotoStep(this.currentStep + 1);
            }

            break;
        } break;
      case "gameover": break;
    }
  }

  gotoStep(index: number) {
    if (this.phase != "game") {
      this.phase = "game";
    }

    this.stepPhase = "ready";
    this.currentStep = index;
    this.stepStartedAt = Date.now();

    const config = this.project?.plan[this.currentStep]!;

    this.stepPhase = "ready";
    this.activeController = createStepController(config, {
      broadcast: () => this.broadcastState(),
      addScore: (playerId, pts) => this.addScore(playerId, pts),
      finish: () => {
        this.stepPhase = "finished";
        this.broadcastState();
      },
    });

    this.broadcastState();
  }

  startStep() {
    if (!this.activeController) return;

    this.stepPhase = "running";
    this.activeController.start();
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

  onGameOver() {
    if (this.phase !== "game") return;
    this.phase = "gameover";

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
  addScore(playerId: string, pts: number) {
    const player = this.players.find(p => p.id == playerId);
    if (player) player.score += pts;

    this.broadcastState();
  }

  removePlayer(playerId: string) {
    this.players = this.players.filter((x) => x.id != playerId);
    this.broadcastState();
  }

  playerMessage(stepId: string, playerId: string, msg: PlayerStepMessage) {
    const c = this.activeController;
    if (!c || c.step.config.id !== stepId || c.step.kind !== msg.kind) return;
    (c.playerMessage as (id: string, m: PlayerStepMessage) => void).call(
      c,
      playerId,
      msg,
    );
  }
  hostMessage(stepId: string, msg: HostStepMessage) {
    const c = this.activeController;
    if (!c || c.step.config.id !== stepId || c.step.kind !== msg.kind) return;
    (c.hostMessage as (m: HostStepMessage) => void).call(c, msg);
  }

  getState(): GameStateDto {
    return {
      currentStep: this.currentStep,
      phase: this.phase,
      players: this.players,
      stepStartedAt: this.stepStartedAt,
      activeStep: this.activeController?.step,
      stepPhase: this.stepPhase,
    };
  }

  private lastSent = 0;
  private pending?: NodeJS.Timeout;

  broadcastState() {
    if (this.pending) return;
    const wait = 100 - (Date.now() - this.lastSent); //TODO: move into constant
    if (wait <= 0) return this.flushState();
    this.pending = setTimeout(() => this.flushState(), wait);
  }

  flushState() {
    this.pending = undefined;
    this.lastSent = Date.now();
    this.server.emit("game:state", this.getState());
  }
}
