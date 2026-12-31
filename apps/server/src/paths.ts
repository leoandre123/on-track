import { homedir } from "os";
import { join } from "path";

const SAFE_ID = /^[a-z0-9-]+$/;
const SAFE_FILE = /^[a-f0-9-]+\.[a-z0-9]+$/;

export const projectsDir =
  process.env.ON_TRACK_PROJECTS ?? join(homedir(), "Documents", "OnTrack");

export function isFilenameSafe(filename: string) {
  return SAFE_FILE.test(filename);
}

export function getProjectDir(id: string): string | undefined {
  return typeof id === "string" && SAFE_ID.test(id)
    ? join(projectsDir, id)
    : undefined;
}

export function getMediaPath(projectId: string, mediaFile: string) {
  return typeof projectId === "string" && SAFE_ID.test(projectId)
    && typeof mediaFile === "string" && SAFE_FILE.test(mediaFile)
    ? join(projectsDir, projectId, "media", mediaFile)
    : undefined;
}