// apps/server/src/media/prepareVideo.ts
import { spawn } from "node:child_process";
import { rename } from "node:fs/promises";
import ffmpegPath from "ffmpeg-static";
import ffprobePath from "ffprobe-static";

export async function probeDuration(file: string): Promise<number> {
  const out = await run(ffprobePath.path, [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    file,
  ]);
  const seconds = Number(out.trim());
  if (!Number.isFinite(seconds) || seconds <= 0)
    throw new Error(`Could not read duration of ${file}`);
  return seconds;
}
export async function prepareVideo(
  input: string,
  output: string,
  targetMs: number,
  onProgress?: (p: number) => void,
) {
  const duration = await probeDuration(input);
  const rate = duration / (targetMs / 1000);
  const tmp = output + ".tmp.mp4";
  const args = [
    "-y",
    "-i",
    input,
    "-filter:v",
    `setpts=PTS/${rate},scale=-2:1080`,
    "-an",
    "-r",
    "30",
    "-g",
    "30",
    "-c:v",
    "libx264",
    "-crf",
    "23",
    "-preset",
    "veryfast",
    "-progress",
    "pipe:1",
    "-nostats",
    tmp,
  ];

  return new Promise<void>((resolve, reject) => {
    const p = spawn(ffmpegPath!, args);

    p.stdout.on("data", (chunk: Buffer) => {
      const m = /out_time_ms=(\d+)/.exec(chunk.toString());
      if (m) onProgress?.(Number(m[1]) / 1_000_000);
    });

    let err = "";
    p.stderr.on("data", (c) => (err += c));

    p.on("error", reject); // binary not found, for example
    p.on("close", async (code) => {
      if (code !== 0)
        return reject(new Error(`ffmpeg exited ${code}: ${err.slice(-500)}`));
      await rename(tmp, output); // only replace when it's finished
      resolve();
    });
  });
}

function run(
  cmd: string,
  args: string[],
  onStdout?: (chunk: string) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args);
    let out = "";
    let err = "";

    p.stdout.on("data", (c: Buffer) => {
      const s = c.toString();
      out += s;
      onStdout?.(s);
    });
    p.stderr.on("data", (c: Buffer) => (err += c.toString()));

    p.on("error", reject); // the program couldn't start (wrong path, not installed)
    p.on("close", (code) => {
      if (code === 0) resolve(out);
      else reject(new Error(`${cmd} exited with ${code}: ${err.slice(-500)}`));
    });
  });
}
