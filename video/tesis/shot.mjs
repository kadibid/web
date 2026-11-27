// Still frames to review the stage without rendering the video, or frames of a rendered video.
//   node shot.mjs --scenes          two frames per scene: mid-way and just before it fades out
//   node shot.mjs --cues <scene>    one frame after each cue of a scene has settled, and its last frame
//   node shot.mjs --scene <scene>   six evenly spaced frames across one scene
//   node shot.mjs 12.5 40 88.2      frames at those seconds
//   node shot.mjs --video [file]    twelve frames taken from the rendered MP4 (default build/video.mp4)
// Options: --scale 0.5 (size of each still), --cols 3 (columns of the contact sheet),
// --dir build/stills (where to write, to keep an earlier set for comparison).
// A run rewrites its directory and, with two frames or more, writes sheet.png in it.
// Evenly spaced frames can land mid-entrance and show half-faded elements; --cues does not.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { ffmpeg, flag, has, launch, openStage, probeSeconds, writeIcons } from "./lib.mjs";

const SETTLE = 0.9; // seconds for an entrance to finish after its cue
const scale = Number(flag("scale", 0.5)), cols = Number(flag("cols", 3)), dir = flag("dir", "build/stills");
const valued = new Set(["scale", "cols", "scene", "cues", "dir", "video", "count"]);
const args = process.argv.slice(2);
const sheet = (count, columns) => {
  ffmpeg(["-y", "-loglevel", "error", "-pattern_type", "glob", "-i", `${dir}/*-t*.png`, "-vf", `tile=${columns}x${Math.ceil(count / columns)}:padding=6:color=0x555555`, "-frames:v", "1", `${dir}/sheet.png`]);
  console.log(`${dir}/sheet.png`);
};
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

if (has("video")) {
  const named = flag("video");
  const file = named && !named.startsWith("--") ? named : "build/video.mp4";
  const count = Number(flag("count", 12)), seconds = probeSeconds(file);
  for (let index = 0; index < count; index += 1) {
    const time = (seconds * (index + 0.5)) / count;
    ffmpeg(["-y", "-loglevel", "error", "-ss", time.toFixed(2), "-i", file, "-frames:v", "1", "-vf", `scale=trunc(iw*${scale}/2)*2:-2`, `${dir}/${String(index + 1).padStart(3, "0")}-t${time.toFixed(2)}.png`]);
  }
  sheet(count, cols);
} else {
  const { scenes, duration } = JSON.parse(readFileSync("build/timeline.json", "utf8"));
  const sceneOf = (id) => {
    const scene = scenes.find((candidate) => candidate.id === id);
    if (!scene) throw new Error(`Unknown scene ${id}. Scenes: ${scenes.map((candidate) => candidate.id).join(", ")}`);
    return scene;
  };
  const last = (scene) => Math.max(scene.start, scene.end - 0.95);
  let times = args.filter((arg, index) => !arg.startsWith("--") && !valued.has(args[index - 1]?.slice(2))).map(Number);
  if (has("scenes")) times = scenes.flatMap((scene) => [scene.start + (scene.end - scene.start) * 0.45, last(scene)]);
  if (has("scene")) {
    const scene = sceneOf(flag("scene"));
    times = Array.from({ length: 6 }, (_, index) => scene.start + ((last(scene) - scene.start) * (index + 0.6)) / 6);
  }
  if (!has("cues") && (!times.length || times.some(Number.isNaN))) throw new Error("Give the seconds to capture, --scenes, --cues <scene>, --scene <scene> or --video.");

  writeIcons();
  const browser = await launch();
  try {
    const { page, errors } = await openStage(browser, { scale });
    if (has("cues")) {
      const scene = sceneOf(flag("cues"));
      const cues = (await page.evaluate(() => window.CUES)).filter((cue) => cue.scene === scene.id).sort((left, right) => left.t - right.t);
      for (const cue of cues) console.log(`  ${cue.t.toFixed(2)} s  ${cue.clip}  "${cue.phrase}"`);
      // Cues less than half a second apart share a frame.
      times = cues.map((cue) => Math.min(cue.t + SETTLE, last(scene))).filter((time, index, all) => index === all.length - 1 || all[index + 1] - time > 0.5);
      times.push(last(scene));
    }
    times = times.map((time) => Math.min(duration, Math.max(0, time)));
    for (const [index, time] of times.entries()) {
      await page.evaluate((seconds) => window.renderAt(seconds), time);
      const file = `${dir}/${String(index + 1).padStart(3, "0")}-t${time.toFixed(2)}.png`;
      await page.screenshot({ path: file });
      console.log(file);
    }
    if (errors.length) throw new Error(`The stage reported errors:\n${[...new Set(errors)].join("\n")}`);
  } finally {
    await browser.close();
  }
  if (times.length > 1) sheet(times.length, cols);
}
