export interface PlaybackState {
  isRunning: boolean;
  startedAt: number;
  anchor: number;
}
export function playbackPosition(p: PlaybackState, now = Date.now()): number {
  return p.isRunning ? p.anchor + (now - p.startedAt) : p.anchor;
}
