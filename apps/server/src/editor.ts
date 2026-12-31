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
import { getMediaPath, getProjectDir, isFilenameSafe } from "./paths";
import { DEFAULT_TRIP_DURATION_MS, type LoadedProject, type Media } from "@on-track/shared";
import { mkdir, rename, rm } from "node:fs/promises";
import { prepareVideo, probeDuration } from "./media/prepeareVideo";

const uploadTmpFile = multer({
  storage: multer.diskStorage({
    destination: (req, _file, cb) => {
      const projectId = req.params.id;
      if (typeof projectId !== "string")
        return cb(new Error("Invalid project id"), "");
      const dir = getProjectDir(projectId);
      if (!dir) return cb(new Error("Invalid project id"), "");
      const media = join(dir, "media", "tmp");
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

  app.post("/api/projects/:id/media", uploadTmpFile.single("file"), async (req, res) => {
    if (!req.file) return res.sendStatus(400);
    const output = getMediaPath(String(req.params.id), req.file.filename);
    try {
      if (!output) return res.sendStatus(400);
      const media = await describeMedia(req.file.path, req.file.filename, req.file.mimetype);
      await rename(req.file.path, output);
      res.status(201).json(media);
    } finally {
      await rm(req.file.path, { force: true });
    }
  });

  app.post("/api/projects/:id/trip-video", uploadTmpFile.single("file"), async (req, res) => {
    if (!req.file) return res.sendStatus(400);
    const fileName = `${randomUUID()}.mp4`;
    const output = getMediaPath(String(req.params.id), fileName);
    try {
      if (!output) return res.sendStatus(400);
      await prepareVideo(req.file.path, output, DEFAULT_TRIP_DURATION_MS);
      res.status(201).json(await describeMedia(output, fileName, "video/mp4"));
    } finally {
      await rm(req.file.path, { force: true });
    }
  });
  app.get("/api/projects/:id/media/:file", (req, res) => {
    const dir = getProjectDir(req.params.id);
    const file = req.params.file;
    if (!dir || typeof file !== "string" || !isFilenameSafe(file))
      return res.sendStatus(400);
    res.sendFile(join(dir, "media", file));
  });
}


// editor.ts
async function describeMedia(
  path: string,
  file: string,
  mimetype: string,
): Promise<Media> {
  if (mimetype.startsWith("image/")) return { type: "IMAGE", file };

  const durationMs = Math.round((await probeDuration(path)) * 1000);
  return {
    type: mimetype.startsWith("audio/") ? "AUDIO" : "VIDEO",
    file,
    durationMs,
  };
}