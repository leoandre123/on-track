import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const configDir =
    process.platform === "win32"
        ? join(process.env.APPDATA ?? homedir(), "on-track")
        : join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "on-track");

const settingsFile = join(configDir, "settings.json");

export interface AppSettings {
    currentProject?: string;
}

export async function readSettings(): Promise<AppSettings> {
    try {
        return JSON.parse(await readFile(settingsFile, "utf8")) as AppSettings;
    } catch {
        return {};
    }
}

export async function writeSettings(settings: AppSettings): Promise<void> {
    await mkdir(configDir, { recursive: true });
    await writeFile(settingsFile, JSON.stringify(settings, null, 2));
}