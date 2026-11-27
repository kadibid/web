// Place every clip in time and write build/timeline.json (and its copy for the stage,
// build/timeline.js): the frame of the video, when each scene starts, when each word is spoken
// and, when the script asks for captions, the lines they show.
//   node timeline.mjs [--draft]
// --draft estimates the timings of clips that have no audio yet, so scenes can be laid out and
// reviewed before any voice is generated.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { captionLines, has, loadScript, norm, placeEffects } from "./lib.mjs";

const SCENE_LEAD = 0.35; // the picture arrives slightly before the voice
// Draft estimate, calibrated on real clips in Spanish and English (within 5 %): characters per
// second of speech, plus a pause after each sentence and each comma.
const DRAFT_RATE = 17, DRAFT_STOP = 0.3, DRAFT_COMMA = 0.12;
const round = (value) => Math.round(value * 1000) / 1000;
const { clips, leadIn, tail, effects, format, captions } = await loadScript();

function estimate(clip) {
  let cursor = 0;
  const words = clip.say.split(/\s+/).filter(Boolean).map((text) => {
    const start = cursor;
    cursor += (text.length + 1) / DRAFT_RATE + (/[.?!:;]$/.test(text) ? DRAFT_STOP : /,$/.test(text) ? DRAFT_COMMA : 0);
    return { text, start, end: start + text.length / DRAFT_RATE };
  });
  return { spoken: words.at(-1).end, words, draft: true };
}

let cursor = leadIn, drafts = 0, voice = 0, words = 0;
const placed = {}, scenes = [];
for (const clip of clips) {
  const file = `audio/${clip.id}.json`;
  let meta;
  if (existsSync(file)) meta = JSON.parse(readFileSync(file, "utf8"));
  else if (has("draft")) { meta = estimate(clip); drafts += 1; }
  else throw new Error(`${file} is missing: run node voice.mjs, or use --draft to estimate timings.`);
  const start = cursor, end = start + meta.spoken;
  voice += meta.spoken;
  words += meta.words.length;
  placed[clip.id] = {
    start: round(start), end: round(end), scene: clip.scene, text: clip.text,
    words: meta.words.flatMap((word) => norm(word.text).length ? [{ w: norm(word.text).join(""), s: round(start + word.start), e: round(start + word.end) }] : []),
  };
  if (scenes.at(-1)?.id !== clip.scene) {
    if (scenes.some((scene) => scene.id === clip.scene)) throw new Error(`script.mjs: scene ${clip.scene} appears twice; clips of a scene must be consecutive.`);
    scenes.push({ id: clip.scene, start: scenes.length ? round(start - SCENE_LEAD) : 0 });
  }
  cursor = end + clip.gap;
}
const duration = round(cursor + tail);
scenes.forEach((scene, index) => (scene.end = scenes[index + 1]?.start ?? duration));

mkdirSync("build", { recursive: true });
const timeline = { duration, draft: drafts > 0, format: format.name, width: format.width, height: format.height, scenes, clips: placed };
// Captions are cut here, where the words and their timings are, and the stage only draws them.
if (captions) timeline.captions = captionLines(clips, placed, captions.chars);
// Effects hang from the voice too. Placing them here finds a phrase that is not said before
// anything is mixed; the mix places them again from the script, so they are not stored.
const sounding = placeEffects(timeline, effects);
const late = sounding.find((effect) => effect.at >= duration);
if (late) throw new Error(`script.mjs: the effect "${late.sound}" would play at ${late.at} s, after the video ends (${duration} s).`);
writeFileSync("build/timeline.json", `${JSON.stringify(timeline)}\n`);
writeFileSync("build/timeline.js", `window.TIMELINE = ${JSON.stringify(timeline)};\n`);

const clock = (seconds) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, "0")}`;
console.log(`duration ${clock(duration)} (${duration} s)${drafts ? ` · DRAFT: ${drafts} clip(s) with estimated timings` : ""}`);
console.log(`  ${words} words · ${voice.toFixed(1)} s of voice · ${(duration - voice).toFixed(1)} s of lead-in, gaps and tail`);
if (format.name !== "landscape" || captions) console.log(`  ${format.name} ${format.width}x${format.height}${captions ? ` · captions in ${timeline.captions.length} line(s)` : ""}`);
for (const scene of scenes) console.log(`  ${scene.id.padEnd(16)} ${clock(scene.start).padStart(7)} → ${clock(scene.end).padStart(7)}  ${(scene.end - scene.start).toFixed(1).padStart(5)} s`);
if (sounding.length) {
  console.log(`${sounding.length} sound effect(s)`);
  const cells = sounding.map((effect) => `${clock(effect.at).padStart(7)} ${effect.sound}`.padEnd(22));
  for (let row = 0; row < cells.length; row += 5) console.log(`  ${cells.slice(row, row + 5).join("").trimEnd()}`);
}
