import type {
  ActiveStepOf,
  GameStep,
  GameStepKind,
  HostStepMessage,
  PlayerStepMessage,
} from "@on-track/shared";
import { TripController } from "./TripController";
import { QuestionsController } from "./QuestionsController";
import { ClosestController } from "./ClosestController";
import { MusicController } from "./MusicController";

export interface StepContext {
  broadcast(): void;
  addScore(playerId: string, points: number): void;
  finish(): void; // the step tells Game it's done
}

export type PlayerStepMessageOf<K extends GameStepKind> = Extract<
  PlayerStepMessage,
  { kind: K }
>;
export type HostStepMessageOf<K extends GameStepKind> = Extract<
  HostStepMessage,
  { kind: K }
>;

export interface StepController<S extends GameStepKind> {
  step: ActiveStepOf<S>; // sent to clients as part of the game state
  start(): void; // host pressed Start
  next(): void; // host pressed Next; the step decides what that means
  playerMessage(playerId: string, msg: PlayerStepMessageOf<S>): void; // player input, if the kind has any
  hostMessage(msg: HostStepMessageOf<S>): void;
  dispose?(): void; // clear timers when leaving the step
}

export type AnyStepController = {
  [K in GameStepKind]: StepController<K>;
}[GameStepKind];

export function createStepController(
  config: GameStep,
  ctx: StepContext,
): AnyStepController {
  switch (config.kind) {
    case "trip":
      return new TripController(config, ctx);
    case "closest":
      return new ClosestController(config, ctx);
    case "question":
      return new QuestionsController(config, ctx);
    case "music":
      return new MusicController(config, ctx);
  }
}
