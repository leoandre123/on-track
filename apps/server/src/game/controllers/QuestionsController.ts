import { type ActiveStepOf, type QuestionStep } from "@on-track/shared";
import type { HostStepMessageOf, PlayerStepMessageOf, StepContext, StepController } from ".";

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
        questionsPhase: config.media ? "media" : "questions"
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
    if (this.step.config.media && this.step.config.media.type != "IMAGE") {
      this.step.state.playback.anchor = 0;
      this.step.state.playback.startedAt = Date.now();
      this.step.state.playback.isRunning = true;

      const timeLeft = this.step.config.media.durationMs;
      this.finishedTimer = setTimeout(() => this.onMediaFinished(), timeLeft);
    }

    this.ctx.broadcast();
  }
  onMediaFinished(): void {
    clearTimeout(this.finishedTimer);
    this.finishedTimer = undefined;

    this.step.state.questionsPhase = "questions"
    this.ctx.broadcast();
  }
  next(): void {

    if (this.step.state.questionsPhase == "media") {
      this.onMediaFinished();
      return;
    }


    const qCount = this.step.config.questions.length;

    for (const answers of Object.entries(this.step.state.answers)) {
      let count = 0;
      let pts = 0;
      for (const a of answers[1]) {
        if (a.accepted) count++;
      }

      if (qCount == 1 && count == 1) { pts = 3 }
      else if (qCount == 2) {
        if (count == 1) pts = 1;
        else if (count == 2) pts = 3;
      } else {
        pts = count;
      }

      if (pts) {
        this.ctx.addScore(answers[0], pts);
      }
    }

    this.ctx.finish();
  }

  guess(playerId: string, answers: string[]) {
    if (this.step.state.answers[playerId]) return;
    this.step.state.answers[playerId] = answers.map((answer, i) => {
      return {
        answer: answer,
        kind: "normal",
        accepted:
          answer.toLowerCase() ==
          this.step.config.questions[i].answer.toLocaleLowerCase(),
      }
    });
    this.ctx.broadcast();
  }

  playerMessage(playerId: string, msg: PlayerStepMessageOf<"question">): void {
    switch (msg.type) {
      case "guess":
        this.guess(playerId, msg.answers)
        break;
    }
  }
}
