import {
  DEFAULT_TRIP_DURATION_MS,
  type ActiveStepOf,
  type PlayerStepMessage,
  type TripStep,
} from "@on-track/shared";
import type { PlayerStepMessageOf, StepController } from "../types";

export class TripController implements StepController<"trip"> {
  step: ActiveStepOf<"trip">;
  finishedTimer?: NodeJS.Timeout;

  constructor(config: TripStep) {
    this.step = {
      kind: "trip",
      config: config,
      state: {
        kind: "trip",
        playback: {
          anchor: 0,
          startedAt: 0,
          isRunning: false,
        },
        state: "ready",
      },
    };
  }
  playerMessage(playerId: string, msg: PlayerStepMessageOf<"trip">): void {
    switch (msg.type) {
      case "brake":
        break;
      case "guess":
        break;
    }
  }

  start(): void {
    this.step.state.state = "running";
    this.step.state.playback.anchor = 0;
    this.step.state.playback.startedAt = Date.now();
    this.step.state.playback.isRunning = true;

    const timeLeft = this.step.config.lengthMs ?? DEFAULT_TRIP_DURATION_MS;

    this.finishedTimer = setTimeout(() => this.onTripFinished(), timeLeft);
  }

  pause() {
    this.step.state.playback.anchor +=
      Date.now() - this.step.state.playback.startedAt;
    this.step.state.playback.isRunning = false;
    clearTimeout(this.finishedTimer);
  }
  resume() {
    this.step.state.playback.startedAt = Date.now();
    this.step.state.playback.isRunning = true;

    const timeLeft =
      (this.step.config.lengthMs ?? DEFAULT_TRIP_DURATION_MS) -
      this.step.state.playback.anchor;
    this.finishedTimer = setTimeout(() => this.onTripFinished(), timeLeft);
  }

  onTripFinished() {
    this.step.state.state = "finished";
  }

  next(): void {}
  dispose(): void {}
}
