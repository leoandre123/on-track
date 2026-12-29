import type { ActiveStepOf, ClosestStep } from "@on-track/shared";
import type { StepContext, StepController } from ".";

export class ClosestController implements StepController<"closest"> {
  step: ActiveStepOf<"closest">;

  constructor(config: ClosestStep, _ctx: StepContext) {
    this.step = {
      kind: "closest",
      config: config,
      state: {
        kind: "closest",
        index: 0,
        round: "ready",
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
