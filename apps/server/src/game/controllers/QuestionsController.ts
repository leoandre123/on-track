import { type ActiveStepOf, type QuestionStep } from "@on-track/shared";
import type { HostStepMessageOf, StepContext, StepController } from ".";

export class QuestionsController implements StepController<"question"> {
  step: ActiveStepOf<"question">;
  finishedTimer?: NodeJS.Timeout;
  ctx: StepContext;

  constructor(config: QuestionStep, ctx: StepContext) {
    this.step = {
      kind: "question",
      config: config,
      state: {
        kind: "question",
        playback: {
          isRunning: false,
          startedAt: 0,
          anchor: 0,
        },
        answers: {},
      },
    };
    this.ctx = ctx;
  }

  markAnswer(playerId: string, correct: boolean, idx: number) {
    this.step.state.answers[playerId][idx].accepted = correct;
    this.ctx.broadcast();
  }

  hostMessage(msg: HostStepMessageOf<"question">): void {
    switch (msg.type) {
      case "markAnswer":
        this.markAnswer(msg.playerId, msg.correct, msg.qIdx);
    }
  }
  start(): void {
    if (this.step.config.videoUrl) {
      this.step.state.playback.anchor = 0;
      this.step.state.playback.startedAt = Date.now();
      this.step.state.playback.isRunning = true;
    }

    this.ctx.broadcast();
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
