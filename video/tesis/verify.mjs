// Check the finished video against the script and the timeline: its length and format, that the
// whole narration is audible over the music and the effects, that every clip is spoken when the
// picture expects it, the loudness, and that the music bed carries no voice. It cannot judge how
// it sounds, and it does not check the sound effects: neither what they sound like nor when.
//   node verify.mjs [build/video.mp4]
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { FPS, clipDrift, ffmpeg, frameOf, loadScript, loudness, norm, transcribe } from "./lib.mjs";

const TOLERANCE = 0.15; // seconds between a clip and the picture
// A clip of a few words gives too few readings for that precision: transcription places a word
// that follows a silence up to several tenths off. It is still checked, with a wider margin.
const SHORT_WORDS = 4, SHORT_TOLERANCE = 0.5;

const file = process.argv[2] ?? "build/video.mp4";
if (!existsSync(file)) throw new Error(`${file} does not exist: run node render.mjs first.`);
const { voice, clips } = await loadScript();
const timeline = JSON.parse(readFileSync("build/timeline.json", "utf8"));
const problems = [];

const probe = JSON.parse(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames", "-of", "json", file], { encoding: "utf8" }).stdout);
const picture = probe.streams.find((stream) => stream.codec_type === "video"), sound = probe.streams.find((stream) => stream.codec_type === "audio");
const seconds = Number(probe.format.duration);
console.log(`picture  ${picture.width}x${picture.height} ${picture.r_frame_rate} fps, ${picture.nb_frames} frames, ${seconds.toFixed(2)} s (timeline ${timeline.duration} s)`);
const frame = frameOf(timeline);
if (picture.width !== frame.width || picture.height !== frame.height || picture.r_frame_rate !== `${FPS}/1`) problems.push(`unexpected picture format: the script asks for ${frame.width}x${frame.height} at ${FPS} fps`);
if (Math.abs(seconds - timeline.duration) > 0.2) problems.push("the video and the timeline differ in length");
if (!sound) problems.push("the video has no audio track");

if (sound) {
  ffmpeg(["-y", "-loglevel", "error", "-i", file, "-vn", "-c:a", "libmp3lame", "-b:a", "128k", "build/verify-audio.mp3"]);
  const level = loudness("build/verify-audio.mp3");
  console.log(`loudness ${level} LUFS (target -16)`);
  if (Math.abs(level + 16) > 1.5) problems.push("loudness is off target");

  // Only what is spoken counts: the transcription also tags sounds, such as an effect or the music.
  const heard = await transcribe("build/verify-audio.mp3", voice.language);
  const said = heard.words.filter((word) => word.type === "word");
  const words = said.flatMap((word) => norm(word.text).length ? [{ w: norm(word.text).join(""), s: word.start }] : []);
  const wanted = norm(clips.map((clip) => clip.say).join(" ")).length, got = said.flatMap((word) => norm(word.text)).length;
  console.log(`words    ${wanted} in the script, ${got} heard in the video`);
  if (Math.abs(wanted - got) > Math.max(6, wanted * 0.04)) problems.push("the narration heard differs from the script");

  // Each clip is located by its own words, and its drift is the median over them.
  let worst = 0, worstShort = 0, short = 0;
  const apart = [];
  for (const clip of clips) {
    const found = clipDrift(timeline.clips[clip.id].words, words);
    if (!found) { problems.push(`clip ${clip.id} was not located in the audio`); console.log(`  ${clip.id.padEnd(8)} NOT LOCATED`); continue; }
    const few = found.words < SHORT_WORDS, drift = Math.abs(found.drift);
    if (few) { short += 1; worstShort = Math.max(worstShort, drift); } else worst = Math.max(worst, drift);
    if (drift > (few ? SHORT_TOLERANCE : TOLERANCE)) apart.push(clip.id);
    console.log(`  ${clip.id.padEnd(8)} drift ${found.drift >= 0 ? "+" : ""}${found.drift.toFixed(2)} s${few ? `  (${found.words} word${found.words > 1 ? "s" : ""} measured: a rough reading)` : ""}`);
  }
  console.log(`sync     worst drift ${worst.toFixed(2)} s${short ? ` · ${short} short clip(s), worst rough reading ${worstShort.toFixed(2)} s` : ""}`);
  if (apart.length) problems.push(`picture and voice drift apart (${apart.join(", ")})`);
  rmSync("build/verify-audio.mp3", { force: true });

  if (existsSync("audio/music.mp3")) {
    const bed = await transcribe("audio/music.mp3", voice.language);
    const sung = bed.words.filter((word) => word.type === "word").length;
    console.log(`music    ${sung ? `${sung} word(s) detected: ${bed.text.slice(0, 120)}` : "no voice detected"}`);
    if (sung > 4) problems.push("the music bed seems to carry a voice");
  }
}
console.log(problems.length ? `PROBLEMS:\n- ${problems.join("\n- ")}` : "The video matches its script and timeline.");
process.exitCode = problems.length ? 1 : 0;
