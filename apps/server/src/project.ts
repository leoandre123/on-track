import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Project } from "@on-track/shared";
import { projectsDir } from "./paths";


export async function loadProject(projectId: string): Promise<Project | null> {
    try {
        const path = join(projectsDir, projectId, "project.json");
        const text = await readFile(path, "utf8");
        return JSON.parse(text) as Project;
    } catch {
        return null;
    }

}

export async function updateProject(projectId: string, project: Project) {
    try {
        const path = join(projectsDir, projectId, "project.json");
        await writeFile(path, JSON.stringify(project), "utf8");
        return true;
    } catch {
        return false;
    }
}

export async function listProjects() {
    const dir = await readdir(projectsDir, { withFileTypes: true });
    const folders = dir.filter(x => x.isDirectory()).map(x => x.name);
    const res = [];
    for (const folder of folders) {
        const proj = await loadProject(folder);
        if (proj == null) continue;
        const name = proj.settings.name;
        res.push({
            name: name,
            id: folder
        });
    }
    return res;
}

export async function createProject(name: string): Promise<string | null> {
    const folderName = toFolderName(name);
    if (folderName.length == 0) return null;

    const folderPath = join(projectsDir, folderName);
    const projectFile = join(folderPath, "project.json");
    await mkdir(projectsDir, { recursive: true });
    try {
        await mkdir(folderPath);
    } catch {
        return null;
    }

    const project: Project = {
        settings: {
            name: name
        },
        plan: []
    };

    await writeFile(projectFile, JSON.stringify(project));

    return folderName;
}

function toFolderName(name: string): string {
    return name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}