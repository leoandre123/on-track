import type { Express } from "express";
import multer from "multer";
import type { Game } from "../game/game";

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 ** 2 },
});
const avatars = new Map<string, Buffer>();

export function setupAvatarApi(app: Express, game: Game) {
    app.post("/api/players/:id/avatar", upload.single("file"), (req, res) => {
        const id = String(req.params.id);
        const player = game.players.find((p) => p.id === id);
        if (!player || req.file?.mimetype !== "image/png")
            return res.sendStatus(400);

        avatars.set(id, req.file.buffer);
        // ?v= makes the TV load a new photo instead of a cached one
        player.avatarUrl = `/api/players/${id}/avatar?v=${Date.now()}`;
        game.broadcastState();
        res.sendStatus(204);
    });

    app.get("/api/players/:id/avatar", (req, res) => {
        const img = avatars.get(String(req.params.id));
        if (!img) return res.sendStatus(404);
        res.type("png").send(img);
    });
}