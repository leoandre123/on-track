import { DEFAULT_CLOSEST_DURATION_MS, distanceKm, type ActiveStepOf, type ClosestStep } from "@on-track/shared";
import type { HostStepMessageOf, PlayerStepMessageOf, StepContext, StepController } from ".";

export class ClosestController implements StepController<"closest"> {
  step: ActiveStepOf<"closest">;
  finishedTimer?: NodeJS.Timeout;
  ctx: StepContext;

  constructor(config: ClosestStep, ctx: StepContext) {
    this.step = {
      kind: "closest",
      config: config,
      state: {
        kind: "closest",
        index: 0,
        round: "playing",
        roundStartedAtMs: 0,
        points: {},
        playerPositions: {}
      },
    };

    this.ctx = ctx;
  }

  hostMessage(_msg: HostStepMessageOf<"closest">): void { }
  playerMessage(playerId: string, msg: PlayerStepMessageOf<"closest">): void {
    switch (msg.type) {
      case "updatePos":
        if (this.step.state.round != "playing") return;
        this.step.state.playerPositions[playerId] = msg.pos;
        this.ctx.broadcast();
        break;
    }


  }

  start(): void {
    this.startRound(0);
  }

  startRound(idx: number) {
    clearTimeout(this.finishedTimer);
    this.step.state.index = idx;
    this.step.state.playerPositions = {};
    this.step.state.points = {};
    this.step.state.round = "playing";
    this.step.state.roundStartedAtMs = Date.now();
    const timeLeft = this.step.config.timePerLocationMs ?? DEFAULT_CLOSEST_DURATION_MS;
    this.finishedTimer = setTimeout(() => this.onRoundFinished(), timeLeft);

    this.ctx.broadcast();
  }



  onRoundFinished(): void {
    clearTimeout(this.finishedTimer);
    this.finishedTimer = undefined;
    this.step.state.round = "timeup";
    this.ctx.broadcast();
  }

  // 2 points for the closest player, 1 for the second closest. Ties share points.
  showResult(): void {
    const state = this.step.state;
    const target = this.step.config.locations[state.index].coords;
    const distances = Object.entries(state.playerPositions).map(
      ([playerId, pos]) => ({ playerId, km: distanceKm(pos, target) }),
    );
    const [first, second] = [...new Set(distances.map((d) => d.km))].sort((a, b) => a - b);

    state.round = "result";
    for (const { playerId, km } of distances) {
      const pts = km === first ? 2 : km === second ? 1 : 0;
      if (!pts) continue;
      state.points[playerId] = pts;
      this.ctx.addScore(playerId, pts);
    }
    this.ctx.broadcast();
  }

  next(): void {
    switch (this.step.state.round) {
      case "playing": this.onRoundFinished(); break;
      case "timeup": this.showResult(); break;
      case "result":
        if (this.step.state.index + 1 >= this.step.config.locations.length) this.ctx.finish();
        else this.startRound(this.step.state.index + 1);
        break;
    }
  }

}
