// Transcribe every generated clip and compare it, word by word, with the script. It catches
// words the voice dropped, added or changed. It cannot judge tone, pace or pronunciation.
//   node check.mjs [--only c05,c06]
// Three outcomes per clip:
//   OK         the transcription matches the script.
//   OK?        it differs only in how the transcriber writes things: numbers as numerals, a name
//              split in two, or a name spelt its own way ("Ontopix" comes back as "OnTopics").
//              Read the pairs. A brand heard as its sound-alike needs no action; an ordinary
//              word heard as another ordinary word is a real change.
//   DIFFERENT  words were dropped, added or changed. Fix the text or regenerate the clip.
import { compareWords, flag, loadScript, norm, pool, transcribe } from "./lib.mjs";

const { clips } = await loadScript();
const only = flag("only")?.split(",");
const selected = clips.filter((clip) => !only || only.includes(clip.id));

const results = await pool(selected, 3, async (clip) => {
  const heard = await transcribe(`audio/${clip.id}.mp3`, clip.speaker.language);
  return { clip, heard: heard.text, stretches: compareWords(norm(clip.say), norm(heard.text)) };
});

let different = 0;
for (const { clip, heard, stretches } of results) {
  if (!stretches.length) { console.log(clip.id, "OK"); continue; }
  const wrong = stretches.some((stretch) => stretch.kind === "different");
  if (wrong) different += 1;
  console.log(clip.id, wrong ? "DIFFERENT" : "OK?");
  for (const { missing, extra, kind } of stretches) console.log(`   ${kind.padEnd(9)} script "${missing.join(" ")}" → heard "${extra.join(" ")}"`);
  if (wrong) console.log(`   heard: ${heard}`);
}
console.log(different ? `${different} clip(s) say something else: fix the text or regenerate with --only <id> --force.` : "Every clip says its script.");
process.exitCode = different ? 1 : 0;
