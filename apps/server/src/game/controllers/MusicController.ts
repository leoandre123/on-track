import { type ActiveStepOf, type MusicStep } from "@on-track/shared";
import type { StepContext, StepController } from ".";

export class MusicController implements StepController<"music"> {
  step: ActiveStepOf<"music">;
  finishedTimer?: NodeJS.Timeout;

  constructor(config: MusicStep, _ctx: StepContext) {
    this.step = {
      kind: "music",
      config: config,
      state: {
        kind: "music",
        playback: {
          isRunning: false,
          startedAt: 0,
          anchor: 0,
        },
      },
    };
  }
  hostMessage(_msg: never): void {
    throw new Error("Method not implemented.");
  }
  start(): void {
    throw new Error("Method not implemented.");
  }
  next(): void {
    throw new Error("Method not implemented.");
  }
  playerMessage(_playerId: string, _msg: never): void {
    throw new Error("Method not implemented.");
  }
  dispose(): void {
    throw new Error("Method not implemented.");
  }
}
