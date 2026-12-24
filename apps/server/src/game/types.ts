import type {
  ActiveStepOf,
  GameStepKind,
  PlayerStepMessage,
} from "@on-track/shared";

export interface StepContext {
  broadcast(): void;
  addScore(playerId: string, points: number): void;
  finish(): void; // the step tells Game it's done
}

export type PlayerStepMessageOf<K extends GameStepKind> = Extract<
  PlayerStepMessage,
  { kind: K }
>;

export interface StepController<S extends GameStepKind> {
  step: ActiveStepOf<S>; // sent to clients as part of the game state
  start(): void; // host pressed Start
  next(): void; // host pressed Next; the step decides what that means
  playerMessage(playerId: string, msg: PlayerStepMessageOf<S>): void; // player input, if the kind has any
  dispose(): void; // clear timers when leaving the step
}
