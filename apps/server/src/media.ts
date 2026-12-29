import type { Express } from "express";
import type { Game } from "./game/game";
import { getProjectDir, isFilenameSafe } from "./paths";
import { join } from "path";

export function setupMediaApi(app: Express, game: Game) {
  app.get("/api/media/:file", (req, res) => {
    if (!game.projectId) return res.sendStatus(404);
    const dir = getProjectDir(game.projectId);
    const file = req.params.file;
    if (!dir || typeof file !== "string" || !isFilenameSafe(file))
      return res.sendStatus(400);
    res.sendFile(join(dir, "media", file));
  });
}
