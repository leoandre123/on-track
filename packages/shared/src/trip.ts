import { DEFAULT_TRIP_DURATION_MS } from "./config.ts";
import type { TripStep } from "./gameStep.ts";

export function currentClueIndex(config: TripStep, positionMs: number): number {
  const count = config.clues.length;
  if (count === 0) return -1;
  const msPerClue = (config.lengthMs ?? DEFAULT_TRIP_DURATION_MS) / count;
  return Math.min(Math.floor(positionMs / msPerClue), count - 1);
}
