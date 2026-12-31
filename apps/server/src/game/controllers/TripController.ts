import {
  DEFAULT_TRIP_DURATION_MS,
  type ActiveStepOf,
  type TripStep,
} from "@on-track/shared";
import type {
  StepController,
  StepContext,
  PlayerStepMessageOf,
  HostStepMessageOf,
} from ".";

export class TripController implements StepController<"trip"> {
  step: ActiveStepOf<"trip">;
  finishedTimer?: NodeJS.Timeout;
  ctx: StepContext;

  get tripLength() {
    return this.step.config.lengthMs ?? DEFAULT_TRIP_DURATION_MS;
  }
  get currentMs() {
    const p = this.step.state.playback;
    return p.isRunning ? p.anchor + (Date.now() - p.startedAt) : p.anchor;
  }

  get currentClue() {
    const msPerClue = this.tripLength / this.step.config.clues.length;
    return Math.min(
      Math.floor(this.currentMs / msPerClue),
      this.step.config.clues.length - 1,
    );
  }

  constructor(config: TripStep, ctx: StepContext) {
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
        answers: {},
        tripPhase: "trip",
      },
    };
    this.ctx = ctx;
  }

  playerMessage(playerId: string, msg: PlayerStepMessageOf<"trip">): void {
    console.log("Player message");
    switch (msg.type) {
      case "brake":
        break;
      case "guess":
        this.guess(playerId, msg.answer);
        break;
    }
  }

  guess(playerId: string, answer: string) {
    if (this.step.state.answers[playerId]) return;
    this.step.state.answers[playerId] = {
      answer: answer,
      atMs: this.currentMs,
      points: this.step.config.clues[this.currentClue]?.points ?? 0,
      accepted:
        answer.toLowerCase() ==
        this.step.config.destination.toLocaleLowerCase(),
    };
    this.ctx.broadcast();
  }

  markAnswer(playerId: string, correct: boolean) {
    this.step.state.answers[playerId].accepted = correct;
    this.ctx.broadcast();
  }

  hostMessage(msg: HostStepMessageOf<"trip">): void {
    switch (msg.type) {
      case "pause":
        this.pause();
        break;
      case "resume":
        this.resume();
        break;
      case "startClue":
        break;
      case "markAnswer": {
        this.markAnswer(msg.playerId, msg.correct);
      }
    }
  }

  start(): void {
    console.log("Start TRIP")
    this.step.state.tripPhase = "trip";
    this.step.state.playback.anchor = 0;
    this.step.state.playback.startedAt = Date.now();
    this.step.state.playback.isRunning = true;

    const timeLeft = this.step.config.lengthMs ?? DEFAULT_TRIP_DURATION_MS;

    this.finishedTimer = setTimeout(() => this.onTripFinished(), timeLeft);

    this.ctx.broadcast();
  }

  pause() {
    this.step.state.playback.anchor +=
      Date.now() - this.step.state.playback.startedAt;
    this.step.state.playback.isRunning = false;
    clearTimeout(this.finishedTimer);
    this.finishedTimer = undefined;

    this.ctx.broadcast();
  }
  resume() {
    this.step.state.playback.startedAt = Date.now();
    this.step.state.playback.isRunning = true;

    const timeLeft =
      (this.step.config.lengthMs ?? DEFAULT_TRIP_DURATION_MS) -
      this.step.state.playback.anchor;
    this.finishedTimer = setTimeout(() => this.onTripFinished(), timeLeft);

    this.ctx.broadcast();
  }

  onTripFinished() {
    clearTimeout(this.finishedTimer);
    this.finishedTimer = undefined;

    this.step.state.tripPhase = "finished";
    this.step.state.playback.anchor +=
      Date.now() - this.step.state.playback.startedAt;
    this.step.state.playback.isRunning = false;

    this.ctx.broadcast();
  }

  next(): void {
    console.log("NEXT!!");

    switch (this.step.state.tripPhase) {
      case "trip":
        this.onTripFinished();
        break;
      case "finished":
        for (const answer of Object.entries(this.step.state.answers)) {
          if (answer[1].accepted)
            this.ctx.addScore(answer[0], answer[1].points);
        }

        this.ctx.finish();
        break;
    }
  }
}
