import { homedir } from "os";
import { join } from "path";

export const projectsDir =
    process.env.ON_TRACK_PROJECTS ?? join(homedir(), "Documents", "OnTrack");