// List the voices this ElevenLabs key can use, optionally filtered by name, label or description.
// Use it to find the narrator in another workspace, or to cast the characters of VOICES.
//   node voices.mjs [text]
import { elevenlabs } from "./lib.mjs";

const filter = process.argv[2]?.toLowerCase();
const { voices } = await elevenlabs("/v2/voices?page_size=100");
for (const voice of voices) {
  const labels = Object.values(voice.labels ?? {}).join(", ");
  const about = (voice.description ?? "").replace(/\s+/g, " ").trim();
  const line = `${voice.voice_id}  ${voice.name}  [${voice.category}${labels ? `: ${labels}` : ""}]${about ? `  ${about.length > 140 ? `${about.slice(0, 139)}…` : about}` : ""}`;
  if (!filter || line.toLowerCase().includes(filter)) console.log(line);
}
