// Render the video: capture every frame of the stage with headless Chromium, encode it with
// ffmpeg in parallel segments, and join them with the soundtrack.
//   node render.mjs [--workers 8] [--out build/video.mp4] [--from 0 --to 20] [--silent]
// --from/--to render an excerpt; --silent renders the picture alone (no soundtrack needed).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FPS, ffmpeg, flag, has, launch, openStage, writeIcons } from "./lib.mjs";

const X264 = ["-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-g", String(FPS * 2)];

if (has("segment")) {
  // One process per segment: frames [first, last) to one MP4.
  const first = Number(flag("first")), last = Number(flag("last")), file = flag("segment");
  const encoder = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", ...X264, "-r", String(FPS), file], { stdio: ["pipe", "inherit", "inherit"] });
  const encoded = new Promise((resolve, reject) => encoder.on("close", (code) => (code ? reject(new Error(`ffmpeg exited with ${code}`)) : resolve())));
  const browser = await launch();
  try {
    const { page, errors } = await openStage(browser);
    for (let frame = first; frame < last; frame += 1) {
      await page.evaluate((seconds) => window.renderAt(seconds), frame / FPS);
      const png = await page.screenshot({ type: "png" });
      if (!encoder.stdin.write(png)) await new Promise((resolve) => encoder.stdin.once("drain", resolve));
    }
    if (errors.length) throw new Error(`The stage reported errors:\n${[...new Set(errors)].join("\n")}`);
  } finally {
    encoder.stdin.end();
    await browser.close();
  }
  await encoded;
} else {
  const { duration, draft } = JSON.parse(readFileSync("build/timeline.json", "utf8"));
  const silent = has("silent");
  if (draft && !silent) throw new Error("The timeline is a draft. Generate the voice first, or pass --silent to render the picture alone.");
  if (!silent && !existsSync("build/soundtrack.m4a")) throw new Error("build/soundtrack.m4a is missing: run node mix.mjs, or pass --silent.");
  const from = Math.round(Number(flag("from", 0)) * FPS), to = Math.round(Number(flag("to", duration)) * FPS);
  const workers = Math.max(1, Number(flag("workers", Math.min(8, Math.max(2, cpus().length - 2)))));
  const out = flag("out", "build/video.mp4");
  writeIcons();
  rmSync("build/segments", { recursive: true, force: true });
  mkdirSync("build/segments", { recursive: true });
  mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const size = Math.ceil((to - from) / workers), started = Date.now();
  const segments = await Promise.all(Array.from({ length: workers }, (_, index) => {
    const first = from + index * size, last = Math.min(to, first + size);
    if (first >= last) return null;
    const file = `build/segments/${String(index).padStart(2, "0")}.mp4`;
    return new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [fileURLToPath(import.meta.url), "--segment", file, "--first", String(first), "--last", String(last)], { stdio: "inherit" });
      child.on("close", (code) => (code ? reject(new Error(`segment ${index} failed`)) : resolve(file)));
    });
  }));
  writeFileSync("build/segments/list.txt", segments.filter(Boolean).map((file) => `file '${path.resolve(file)}'`).join("\n"));
  const excerpt = from > 0 || to < Math.round(duration * FPS);
  const picture = ["-f", "concat", "-safe", "0", "-i", "build/segments/list.txt"];
  if (silent) ffmpeg(["-y", "-loglevel", "error", ...picture, "-c:v", "copy", "-movflags", "+faststart", out]);
  else ffmpeg(["-y", "-loglevel", "error", ...picture, ...(excerpt ? ["-ss", String(from / FPS), "-t", String((to - from) / FPS)] : []), "-i", "build/soundtrack.m4a", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", excerpt ? "aac" : "copy", "-movflags", "+faststart", "-shortest", out]);
  rmSync("build/segments", { recursive: true, force: true });
  console.log(`${to - from} frames in ${((Date.now() - started) / 1000).toFixed(0)} s → ${out}`);
}
