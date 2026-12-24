import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { LoadedProject, Project, ProjectInfo } from "@on-track/shared";
import { getProjectDir, projectsDir } from "./paths";

export async function loadProject(
  projectId: string,
): Promise<LoadedProject | undefined> {
  try {
    const projectPath = getProjectDir(projectId);
    if (!projectPath) return undefined;

    const path = join(projectPath, "project.json");
    const text = await readFile(path, "utf8");
    return { id: projectId, ...JSON.parse(text) } satisfies LoadedProject;
  } catch {
    return undefined;
  }
}

export async function updateProject(projectId: string, project: LoadedProject) {
  try {
    const projectPath = getProjectDir(projectId);
    if (!projectPath) return false;

    const path = join(projectPath, "project.json");

    const { id: _, ...data } = project;
    await writeFile(path, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function listProjects(): Promise<ProjectInfo[]> {
  const dir = await readdir(projectsDir, { withFileTypes: true });
  const folders = dir.filter((x) => x.isDirectory()).map((x) => x.name);
  const res = [];
  for (const folder of folders) {
    const proj = await loadProject(folder);
    if (proj == null) continue;
    const name = proj.settings.name;
    res.push({
      name: name,
      id: folder,
    });
  }
  return res;
}

export async function createProject(name: string): Promise<string | null> {
  const projectId = toId(name);
  if (projectId.length == 0) return null;
  const projectPath = getProjectDir(projectId);
  if (!projectPath) return null;

  const projectFile = join(projectPath, "project.json");
  await mkdir(projectsDir, { recursive: true });
  try {
    await mkdir(projectPath);
  } catch {
    return null;
  }

  const project: Project = {
    settings: {
      name: name,
    },
    plan: [],
  };

  await writeFile(projectFile, JSON.stringify(project));

  return projectId;
}

function toId(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
