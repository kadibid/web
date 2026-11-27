// Generate the voice-over of every clip in script.mjs, with per-word timings beside each audio.
// A clip is spoken by the narrator (VOICE) or, when it names one in `voice`, by a character of
// VOICES. Only clips whose text or voice changed are generated again.
//   node voice.mjs [--only c05,c06] [--force]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { elevenlabs, flag, has, loadScript, probeSeconds } from "./lib.mjs";

const { voice, clips } = await loadScript();
if (!voice?.voiceId || !voice?.model) throw new Error("script.mjs: VOICE needs a voiceId and a model.");
const only = flag("only")?.split(",");
mkdirSync("audio", { recursive: true });

const hashOf = (clip) => createHash("sha1").update(JSON.stringify([clip.say, clip.speaker])).digest("hex").slice(0, 12);

// Per-character timings to per-word timings. Bracketed delivery tags are not words.
function wordsOf(alignment) {
  const words = [];
  let current = null, tag = false;
  alignment.characters.forEach((character, index) => {
    if (character === "[") { tag = true; current = null; return; }
    if (tag) { if (character === "]") tag = false; return; }
    if (/\s/.test(character)) { current = null; return; }
    if (!current) words.push((current = { text: "", start: alignment.character_start_times_seconds[index], end: 0 }));
    current.text += character;
    current.end = alignment.character_end_times_seconds[index];
  });
  return words.map((word) => ({ text: word.text, start: Number(word.start.toFixed(3)), end: Number(word.end.toFixed(3)) }));
}

let generated = 0, characters = 0;
for (const [index, clip] of clips.entries()) {
  if (only && !only.includes(clip.id)) continue;
  const meta = `audio/${clip.id}.json`, hash = hashOf(clip);
  if (!has("force") && existsSync(meta) && existsSync(`audio/${clip.id}.mp3`) && JSON.parse(readFileSync(meta, "utf8")).hash === hash) {
    console.log(clip.id, "up to date");
    continue;
  }
  const speaker = clip.speaker, sameVoice = (other) => other && other.voice === clip.voice;
  const data = await elevenlabs(`/v1/text-to-speech/${speaker.voiceId}/with-timestamps?output_format=mp3_44100_192`, {
    method: "POST",
    body: {
      text: clip.say,
      model_id: speaker.model,
      voice_settings: speaker.settings,
      // A neighbouring clip in the same voice gives the model context, so intonation carries
      // across clips. Another speaker's line is not what this voice just said.
      ...(sameVoice(clips[index - 1]) ? { previous_text: clips[index - 1].say } : {}),
      ...(sameVoice(clips[index + 1]) ? { next_text: clips[index + 1].say } : {}),
      ...(speaker.model === "eleven_multilingual_v2" || !speaker.language ? {} : { language_code: speaker.language }),
    },
  });
  writeFileSync(`audio/${clip.id}.mp3`, Buffer.from(data.audio_base64, "base64"));
  const words = wordsOf(data.alignment);
  const seconds = probeSeconds(`audio/${clip.id}.mp3`);
  writeFileSync(meta, `${JSON.stringify({ hash, seconds, spoken: words.at(-1).end, words }, null, 1)}\n`);
  generated += 1;
  characters += clip.say.length;
  console.log(...[clip.id, `${seconds.toFixed(2)} s`, `${(words.length / words.at(-1).end).toFixed(2)} words/s`, clip.voice && `(${clip.voice})`].filter(Boolean));
}
console.log(`${generated} clip(s) generated, ${characters} characters sent.`);
