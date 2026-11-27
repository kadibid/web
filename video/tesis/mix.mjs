// Build the soundtrack: place each clip at its time, level the voices, add the sound effects of
// the script where the voice triggers them, put the music underneath (lower still while a voice
// speaks) and bring the whole to -16 LUFS.
//   node mix.mjs
import { existsSync, readFileSync } from "node:fs";
import { ffmpeg, loadScript, loudness, placeEffects } from "./lib.mjs";

const VOICE_LUFS = -17; // every clip, so that different voices sit at the same level
const SFX_LUFS = -21; // an effect at gain 0; EFFECTS trims each one with `gain`
const MUSIC_DB = -8.5; // gain on the bed before ducking
const TARGET = "I=-16:TP=-1.5:LRA=11";

const { clips, music, effects } = await loadScript();
const timeline = JSON.parse(readFileSync("build/timeline.json", "utf8"));
const { duration, draft, clips: placed } = timeline;
if (draft) throw new Error("The timeline is a draft: run node voice.mjs and node timeline.mjs before mixing.");
const withMusic = music !== false && existsSync("audio/music.mp3");
if (music !== false && !withMusic) console.log("No audio/music.mp3: mixing without a bed (run node music.mjs for one).");
const sounding = placeEffects(timeline, effects);
const silent = [...new Set(sounding.map((effect) => effect.sound))].filter((name) => !existsSync(`audio/sfx/${name}.mp3`));
if (silent.length) throw new Error(`No audio for the sound(s) ${silent.join(", ")}: run node sfx.mjs, or put audio/sfx/<name>.mp3 there yourself.`);

// The gain that brings a file to a level. A sound too short or too quiet to measure is left as it is.
const levels = {};
const gainTo = (file, target) => {
  levels[file] ??= loudness(file);
  return Number.isFinite(levels[file]) && levels[file] > -50 ? target - levels[file] : 0;
};

const inputs = [], filters = [];
const layer = (file, seconds, gain, label) => {
  const index = inputs.length / 2, delay = Math.round(seconds * 1000);
  inputs.push("-i", file);
  filters.push(`[${index}:a]aresample=48000,aformat=channel_layouts=stereo,volume=${gain.toFixed(2)}dB,adelay=${delay}|${delay}[${label}${index}]`);
  return `[${label}${index}]`;
};
const voices = clips.map((clip) => layer(`audio/${clip.id}.mp3`, placed[clip.id].start, gainTo(`audio/${clip.id}.mp3`, VOICE_LUFS), "v"));
const sfx = sounding.map((effect) => layer(`audio/sfx/${effect.sound}.mp3`, effect.at, gainTo(`audio/sfx/${effect.sound}.mp3`, SFX_LUFS) + effect.gain, "s"));

const layers = ["[voice]"];
filters.push(`${voices.join("")}amix=inputs=${voices.length}:normalize=0,apad,atrim=0:${duration}${withMusic ? ",asplit=2[voice][key]" : "[voice]"}`);
if (sfx.length) {
  filters.push(`${sfx.join("")}amix=inputs=${sfx.length}:normalize=0,apad,atrim=0:${duration}[fx]`);
  layers.push("[fx]");
}
if (withMusic) {
  const bed = inputs.length / 2;
  inputs.push("-stream_loop", "-1", "-i", "audio/music.mp3");
  filters.push(`[${bed}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${duration},volume=${MUSIC_DB}dB,afade=t=in:d=1.2,afade=t=out:st=${(duration - 3.2).toFixed(2)}:d=3.2[music]`);
  filters.push("[music][key]sidechaincompress=threshold=0.02:ratio=6:attack=60:release=700[bed]");
  layers.push("[bed]");
}
filters.push(`${layers.join("")}${layers.length > 1 ? `amix=inputs=${layers.length}:normalize=0,` : ""}alimiter=limit=0.84[out]`);
ffmpeg(["-y", "-loglevel", "error", ...inputs, "-filter_complex", filters.join(";"), "-map", "[out]", "-ar", "48000", "build/mix.wav"]);

// Final level in two passes: measure, then apply a linear gain.
const report = ffmpeg(["-i", "build/mix.wav", "-af", `loudnorm=${TARGET}:print_format=json`, "-f", "null", "-"]).stderr;
const measured = JSON.parse(report.slice(report.lastIndexOf("{"), report.lastIndexOf("}") + 1));
const level = `loudnorm=${TARGET}:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`;
ffmpeg(["-y", "-loglevel", "error", "-i", "build/mix.wav", "-af", level, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "build/soundtrack.m4a"]);
console.log(`build/soundtrack.m4a · ${duration} s · ${loudness("build/soundtrack.m4a")} LUFS · ${voices.length} clip(s)${sfx.length ? `, ${sfx.length} effect(s)` : ""}${withMusic ? ", music" : ", no music"}`);
