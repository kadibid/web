// Generate the music bed with ElevenLabs Music: instrumental and discreet, it sits under the voice.
// The prompt comes from OPTIONS.music.prompt in script.mjs. Skip this step to bring your own
// audio/music.mp3, or set OPTIONS.music to false for a voice-only video.
//   node music.mjs [--force]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { elevenlabs, has, loadScript } from "./lib.mjs";

const DEFAULT_PROMPT = [
  "Instrumental underscore for a calm, confident B2B technology explainer video.",
  "Warm felt piano motif with soft analog synth pads and a gentle, steady pulse.",
  "It opens sparse and curious, builds quietly with light percussion and a soft bass in the middle,",
  "and resolves hopeful and open at the end. Minimal, elegant, unobtrusive, no big drops.",
  "Around 96 BPM, major key. No vocals, no voice, no choir.",
].join(" ");
const MAX_MS = 300000; // longer videos loop the bed in the mix

const { music } = await loadScript();
if (music === false) { console.log("OPTIONS.music is false: no music bed."); process.exit(0); }
if (existsSync("audio/music.mp3") && !has("force")) { console.log("audio/music.mp3 exists (use --force to replace it)."); process.exit(0); }
const { duration } = JSON.parse(readFileSync("build/timeline.json", "utf8"));
const length = Math.min(MAX_MS, Math.ceil(duration + 1) * 1000);
const audio = await elevenlabs("/v1/music?output_format=mp3_44100_192", {
  method: "POST", raw: true,
  body: { prompt: music?.prompt ?? DEFAULT_PROMPT, music_length_ms: length, model_id: music?.model ?? "music_v1", force_instrumental: true },
});
mkdirSync("audio", { recursive: true });
writeFileSync("audio/music.mp3", audio);
console.log(`audio/music.mp3 · ${(length / 1000).toFixed(0)} s · ${(audio.length / 1e6).toFixed(1)} MB`);
