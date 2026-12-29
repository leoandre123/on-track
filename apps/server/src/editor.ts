import type { Express } from "express";
import {
  createProject,
  listProjects,
  loadProject,
  updateProject,
} from "./project";
import multer from "multer";
import { extname, join } from "node:path";
import { randomUUID } from "node:crypto";
import { getProjectDir, isFilenameSafe } from "./paths";
import type { LoadedProject } from "@on-track/shared";
import { mkdir } from "node:fs/promises";

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, _file, cb) => {
      const id = req.params.id;
      if (typeof id !== "string")
        return cb(new Error("Invalid project id"), "");
      const dir = getProjectDir(id);
      if (!dir) return cb(new Error("Invalid project id"), "");
      const media = join(dir, "media");
      mkdir(media, { recursive: true }).then(
        () => cb(null, media),
        (err) => cb(err, ""),
      );
    },
    filename: (_req, file, cb) =>
      cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 2 * 1024 ** 3 },
});

export function setupEditorApi(app: Express) {
  app.get("/api/projects", async (_req, res) => {
    res.send(await listProjects());
  });

  app.get("/api/projects/:id", async (req, res) => {
    const proj = await loadProject(req.params.id);
    if (proj == null) {
      res.sendStatus(404);
    } else {
      res.send(proj);
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    const success = await updateProject(
      req.params.id,
      req.body as LoadedProject,
    );
    if (success) {
      res.sendStatus(200);
    } else {
      res.sendStatus(500);
    }
  });

  app.post("/api/projects/:name", async (req, res) => {
    const { name } = req.params;
    let id = await createProject(name);
    if (id) {
      res.status(200).send({ id: id });
    } else {
      res.sendStatus(409);
    }
  });

  app.post("/api/projects/:id/media", upload.single("file"), (req, res) => {
    if (!req.file) return res.sendStatus(400);
    res.status(201).json({ fileName: req.file.filename });
  });
  app.get("/api/projects/:id/media/:file", (req, res) => {
    const dir = getProjectDir(req.params.id);
    const file = req.params.file;
    if (!dir || typeof file !== "string" || !isFilenameSafe(file))
      return res.sendStatus(400);
    res.sendFile(join(dir, "media", file));
  });
}
