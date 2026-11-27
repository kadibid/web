// Generate the sound effects that SOUNDS describes in script.mjs, one MP3 each in audio/sfx/.
// Only sounds whose description changed are generated again. A sound you bring yourself goes to
// audio/sfx/<name>.mp3 and needs no entry in SOUNDS. Where each effect plays is decided by
// EFFECTS, from the voice; node timeline.mjs lists the times and node mix.mjs puts them in.
//   node sfx.mjs [--only pop,ding] [--force]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { elevenlabs, flag, has, loadScript, probeSeconds } from "./lib.mjs";

const { sounds, effects } = await loadScript();
const only = flag("only")?.split(",");
mkdirSync("audio/sfx", { recursive: true });

let generated = 0;
for (const [name, sound] of Object.entries(sounds)) {
  if (only && !only.includes(name)) continue;
  const file = `audio/sfx/${name}.mp3`, meta = `audio/sfx/${name}.json`;
  const request = { text: sound.prompt, ...(sound.seconds ? { duration_seconds: sound.seconds } : {}), prompt_influence: sound.influence ?? 0.5 };
  const hash = createHash("sha1").update(JSON.stringify(request)).digest("hex").slice(0, 12);
  if (!has("force") && existsSync(file)) {
    // An MP3 with no record beside it was not generated here: it is the user's, and is kept.
    if (!existsSync(meta)) { console.log(name, "kept: audio/sfx has a file of yours with this name (--force replaces it)"); continue; }
    if (JSON.parse(readFileSync(meta, "utf8")).hash === hash) { console.log(name, "up to date"); continue; }
  }
  writeFileSync(file, await elevenlabs("/v1/sound-generation", { method: "POST", raw: true, body: request }));
  const seconds = probeSeconds(file);
  writeFileSync(meta, `${JSON.stringify({ hash, seconds }, null, 1)}\n`);
  generated += 1;
  console.log(name, `${seconds.toFixed(2)} s`);
}
console.log(`${generated} sound(s) generated.`);

const missing = [...new Set(effects.map((effect) => effect.sound))].filter((name) => !existsSync(`audio/sfx/${name}.mp3`));
if (missing.length) {
  console.log(`EFFECTS uses sound(s) with no audio yet: ${missing.join(", ")}. Describe them in SOUNDS, or put audio/sfx/<name>.mp3 there yourself.`);
  process.exitCode = 1;
}
