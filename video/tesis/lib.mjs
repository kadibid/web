// Shared helpers for the video toolkit: the ElevenLabs client, the headless browser, the icon
// subset and the text normalisation that ties the picture to the voice.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const FPS = 30;
/**
 * The frames a video can have. OPTIONS.format in script.mjs picks one. `captionChars` is how
 * long a caption line may be in that frame, in characters.
 */
export const FORMATS = {
  landscape: { width: 1920, height: 1080, captionChars: 46 },
  vertical: { width: 1080, height: 1920, captionChars: 30 },
};
/** The frame of a timeline. A timeline written before formats existed is landscape. */
export const frameOf = (timeline) => ({ width: timeline.width ?? FORMATS.landscape.width, height: timeline.height ?? FORMATS.landscape.height });
const round = (value) => Math.round(value * 1000) / 1000;

/** Words as the cue lookup compares them: no accents, case or punctuation. */
export const norm = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

function distance(left, right) {
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= right.length; j += 1) row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1));
    previous = row;
  }
  return previous[right.length];
}
const near = (left, right) => Math.min(left.length, right.length) >= 5 && distance(left, right) <= Math.floor(Math.max(left.length, right.length) / 4);

/**
 * Compare the words a script wants with the words a transcription heard. Returns the stretches
 * where they differ, each with its kind: "number" (numerals for number words), "spacing" (a name
 * split or joined), "spelling" (a word the transcriber writes its own way, such as a brand) or
 * "different" (words dropped, added or changed).
 */
export function compareWords(want, got) {
  const table = Array.from({ length: want.length + 1 }, () => new Uint16Array(got.length + 1));
  for (let i = want.length - 1; i >= 0; i -= 1) for (let j = got.length - 1; j >= 0; j -= 1) table[i][j] = want[i] === got[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const stretches = [];
  let i = 0, j = 0, current = null;
  const open = () => { if (!current) { current = { missing: [], extra: [] }; stretches.push(current); } return current; };
  while (i < want.length || j < got.length) {
    if (i < want.length && j < got.length && want[i] === got[j]) { current = null; i += 1; j += 1; }
    else if (j < got.length && (i === want.length || table[i][j + 1] >= table[i + 1][j])) open().extra.push(got[j++]);
    else open().missing.push(want[i++]);
  }
  return stretches.map(({ missing, extra }) => {
    if (missing.length && missing.join("") === extra.join("")) return { missing, extra, kind: "spacing" };
    const left = [...missing], right = [...extra];
    for (const word of missing) {
      const match = right.findIndex((candidate) => near(word, candidate));
      if (match >= 0) { left.splice(left.indexOf(word), 1); right.splice(match, 1); }
    }
    const respelt = left.length < missing.length;
    if (!left.length && !right.length) return { missing, extra, kind: "spelling" };
    if (left.length && right.length && right.every((word) => /^\d+$/.test(word))) return { missing, extra, kind: respelt ? "spelling" : "number" };
    if (left.length && right.length && near(left.join(""), right.join(""))) return { missing, extra, kind: "spelling" };
    return { missing, extra, kind: "different" };
  });
}

export const flag = (name, fallback) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : fallback);
export const has = (name) => process.argv.includes(`--${name}`);

/**
 * The script of this video: the narrator, the other voices, the clips, the sound effects and
 * the options. Each clip carries its `speaker`: the narrator, or the narrator overridden field
 * by field by the entry of VOICES that the clip names in `voice`. `format` comes back as the
 * frame, `{ name, width, height }`, and `captions` as `{ chars }`, or false when they are off.
 */
export async function loadScript() {
  const script = await import(pathToFileURL(path.resolve("script.mjs")).href);
  const voice = script.VOICE, voices = script.VOICES ?? {};
  const clips = script.CLIPS.map((clip) => ({ gap: 1, ...clip, say: clip.say ?? clip.text }));
  const ids = new Set();
  for (const clip of clips) {
    if (!/^[a-z0-9-]+$/.test(clip.id ?? "")) throw new Error(`script.mjs: clip id must be kebab-case: ${clip.id}`);
    if (ids.has(clip.id)) throw new Error(`script.mjs: duplicate clip id ${clip.id}`);
    if (!clip.scene || !clip.text) throw new Error(`script.mjs: clip ${clip.id} needs a scene and a text`);
    if (clip.voice !== undefined && !voices[clip.voice]) throw new Error(`script.mjs: clip ${clip.id} names the voice "${clip.voice}", which VOICES does not have${Object.keys(voices).length ? ` (it has: ${Object.keys(voices).join(", ")})` : ""}`);
    clip.speaker = clip.voice === undefined ? voice : { ...voice, ...voices[clip.voice] };
    ids.add(clip.id);
  }
  const sounds = script.SOUNDS ?? {}, effects = script.EFFECTS ?? [];
  for (const [name, sound] of Object.entries(sounds)) {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`script.mjs: sound name must be kebab-case: ${name}`);
    if (typeof sound?.prompt !== "string" || !sound.prompt.trim()) throw new Error(`script.mjs: sound ${name} needs a prompt that describes it`);
  }
  const scenes = new Set(clips.map((clip) => clip.scene));
  for (const effect of effects) {
    const label = `script.mjs: effect ${JSON.stringify(effect)}`;
    if (!/^[a-z0-9-]+$/.test(effect.sound ?? "")) throw new Error(`${label} needs a sound`);
    if ((effect.clip === undefined) === (effect.scene === undefined)) throw new Error(`${label} needs either a clip or a scene`);
    if (effect.clip !== undefined && !ids.has(effect.clip)) throw new Error(`${label} names a clip that does not exist`);
    if (effect.scene !== undefined && !scenes.has(effect.scene)) throw new Error(`${label} names a scene that no clip uses`);
    if (effect.scene !== undefined && effect.phrase !== undefined) throw new Error(`${label} has a phrase: name the clip that says it instead of the scene`);
    for (const key of ["offset", "gain", "nth"]) if (effect[key] !== undefined && !Number.isFinite(effect[key])) throw new Error(`${label}: ${key} must be a number`);
  }
  const options = { leadIn: 0.7, tail: 4, music: {}, ...script.OPTIONS };
  const name = options.format ?? "landscape";
  if (!Object.hasOwn(FORMATS, name)) throw new Error(`script.mjs: OPTIONS.format is ${JSON.stringify(name)}; it can be ${Object.keys(FORMATS).map((format) => `"${format}"`).join(" or ")}`);
  const chars = options.captions?.chars ?? FORMATS[name].captionChars;
  if (options.captions && (!Number.isFinite(chars) || chars < 8)) throw new Error("script.mjs: OPTIONS.captions.chars is the longest a caption line may be, in characters: a number, 8 or more");
  return { ...options, format: { name, width: FORMATS[name].width, height: FORMATS[name].height }, captions: options.captions ? { chars } : false, voice, voices, clips, sounds, effects };
}

/**
 * When each sound effect plays. An effect hangs from the voice as a cue does: from the phrase a
 * clip says (its nth occurrence), from the start of a clip, or from the start of a scene, plus
 * an `offset` in seconds. Returns `{ sound, at, gain }` in order of time.
 */
export function placeEffects(timeline, effects) {
  const placed = effects.map((effect) => {
    let start;
    if (effect.scene !== undefined) start = timeline.scenes.find((scene) => scene.id === effect.scene).start;
    else {
      const clip = timeline.clips[effect.clip];
      start = clip.start;
      if (effect.phrase !== undefined) {
        const want = norm(effect.phrase), nth = effect.nth ?? 0;
        let seen = 0, found = -1;
        for (let index = 0; index <= clip.words.length - want.length && found < 0; index += 1) {
          if (want.length && want.every((word, step) => clip.words[index + step].w === word) && seen++ === nth) found = index;
        }
        if (found < 0) throw new Error(`script.mjs: effect "${effect.sound}": clip ${effect.clip} does not say "${effect.phrase}"${nth ? ` ${nth + 1} times` : ""}. It says: ${clip.text}`);
        start = clip.words[found].s;
      }
    }
    return { sound: effect.sound, at: Math.max(0, Math.round((start + (effect.offset ?? 0)) * 1000) / 1000), gain: effect.gain ?? 0 };
  });
  return placed.sort((left, right) => left.at - right.at);
}

const CAPTION_LEAD = 0.12; // a line appears this long before its first word
const CAPTION_HOLD = 0.7; // and stays this long after its last one, unless the next line comes first
/**
 * The captions of a video: every clip cut into short lines that follow the voice. A line is a
 * sentence, or a part of a long one: a sentence longer than `chars` characters is cut into
 * parts of similar length, at a comma when one is near, so that no line is left with a stray
 * word. `placed` are the clips of the timeline. Returns `{ clip, s, e, words }` per line, in
 * order, where `words` are `{ t, s, e }`: the word as the script shows it and when it is said.
 */
export function captionLines(clips, placed, chars) {
  const lines = [];
  for (const clip of clips) {
    const shown = clip.text.split(/\s+/).filter((token) => norm(token).length), spoken = placed[clip.id].words;
    if (shown.length !== spoken.length) throw new Error(`script.mjs: captions show the text of a clip with the timings of what it says, word by word, and clip ${clip.id} shows ${shown.length} words and says ${spoken.length}. Give its \`say\` the same words in the same order as its \`text\`.`);
    const sentences = [[]];
    shown.forEach((token, index) => {
      sentences.at(-1).push({ t: token, s: spoken[index].s, e: spoken[index].e });
      if (/[.?!…]["'»)\]]*$/.test(token) && index < shown.length - 1) sentences.push([]);
    });
    for (const sentence of sentences) {
      const size = (word) => word.t.length + 1;
      const total = sentence.reduce((sum, word) => sum + size(word), 0), target = total / Math.ceil(total / chars);
      let line = [], length = 0, left = total;
      sentence.forEach((word, index) => {
        line.push(word);
        length += size(word);
        left -= size(word);
        const next = sentence[index + 1];
        // Close the part once it has its share, or at a comma near it, unless what is left
        // would be too short to stand as a line of its own.
        if (next && left >= target * 0.6 && (length + size(next) / 2 > target || (/,$/.test(word.t) && length >= target * 0.6))) {
          lines.push({ clip: clip.id, words: line });
          line = [];
          length = 0;
        }
      });
      if (line.length) lines.push({ clip: clip.id, words: line });
    }
  }
  return lines.map((line, index) => {
    const next = lines[index + 1];
    return {
      clip: line.clip,
      s: round(Math.max(0, line.words[0].s - CAPTION_LEAD)),
      e: round(Math.min(next ? next.words[0].s - CAPTION_LEAD : Infinity, line.words.at(-1).e + CAPTION_HOLD)),
      words: line.words,
    };
  });
}

/**
 * How far a clip sounds from where the timeline puts it, in seconds. `spoken` are the clip's
 * words in the timeline and `heard` the words transcribed from the finished audio, both as
 * `{ w, s }`. Each word is paired with the nearest transcribed copy of itself and the drift is
 * the median of the differences, so a word the transcriber misplaces or misspells does not
 * decide the result. The first word is left out when there are others: transcription stamps a
 * word that follows a silence early. Returns null when under half of the words are found.
 */
export function clipDrift(spoken, heard) {
  const used = new Set(), differences = [];
  spoken.forEach((expected, position) => {
    let best = -1;
    heard.forEach((word, index) => {
      if (used.has(index) || word.w !== expected.w || Math.abs(word.s - expected.s) > 1.5) return;
      if (best < 0 || Math.abs(word.s - expected.s) < Math.abs(heard[best].s - expected.s)) best = index;
    });
    if (best < 0) return;
    used.add(best);
    differences.push({ position, value: heard[best].s - expected.s });
  });
  if (!differences.length || differences.length * 2 < spoken.length) return null;
  const values = (differences.length > 1 ? differences.filter((difference) => difference.position > 0) : differences).map((difference) => difference.value).sort((left, right) => left - right);
  const middle = values.length >> 1;
  return { drift: values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2, words: values.length };
}

function apiKey() {
  if (!process.env.ELEVENLABS_API_KEY && existsSync(".env")) process.loadEnvFile(".env");
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("ELEVENLABS_API_KEY is not set. Export it, write it to .env, or run node with --env-file=<file>.");
  return key;
}

/**
 * Call the ElevenLabs API. `body` is sent as JSON, `form` as multipart; `raw` returns the bytes.
 * A busy or failing service is retried a few times before giving up.
 */
export async function elevenlabs(pathname, { method = "GET", body, form, raw = false } = {}) {
  const key = apiKey();
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(`https://api.elevenlabs.io${pathname}`, {
      method,
      headers: { "xi-api-key": key, ...(body ? { "content-type": "application/json" } : {}) },
      body: form ? form() : body ? JSON.stringify(body) : undefined,
    });
    if (response.ok) return raw ? Buffer.from(await response.arrayBuffer()) : response.json();
    const detail = (await response.text()).slice(0, 500);
    if ((response.status !== 429 && response.status < 500) || attempt === 5) throw new Error(`ElevenLabs ${response.status}: ${detail}`);
    await new Promise((resolve) => setTimeout(resolve, 2000 * 2 ** (attempt - 1)));
  }
}

/** Run `task` over `items`, a few at a time, keeping their order. */
export async function pool(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index], index);
    }
  }));
  return results;
}

/** Transcribe an audio file; returns the text and the words with their start times. */
export async function transcribe(file, language) {
  const bytes = readFileSync(file);
  // A form body can be sent once, so each retry builds its own.
  const form = () => {
    const data = new FormData();
    data.append("model_id", "scribe_v1");
    if (language) data.append("language_code", language);
    data.append("tag_audio_events", "true");
    data.append("file", new Blob([bytes], { type: "audio/mpeg" }), path.basename(file));
    return data;
  };
  return elevenlabs("/v1/speech-to-text", { method: "POST", form });
}

export function ffmpeg(args, options = {}) {
  const result = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", ...options });
  if (result.error) throw new Error(`ffmpeg is required and was not found: ${result.error.message}`);
  if (result.status !== 0 && !options.allowFailure) throw new Error(`ffmpeg failed:\n${result.stderr.slice(-1500)}`);
  return result;
}

export function probeSeconds(file) {
  const result = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
  if (result.error) throw new Error(`ffprobe is required and was not found: ${result.error.message}`);
  return Number(result.stdout.trim());
}

/** Integrated loudness of an audio or video file, in LUFS. */
export function loudness(file, filter = "ebur128") {
  const report = ffmpeg(["-i", file, "-af", filter, "-f", "null", "-"]).stderr;
  const values = [...report.matchAll(/I:\s+(-?[\d.]+) LUFS/g)];
  return values.length ? Number(values.at(-1)[1]) : NaN;
}

function cachedHeadlessShell() {
  const cache = process.env.PLAYWRIGHT_BROWSERS_PATH
    ?? (process.platform === "darwin" ? path.join(homedir(), "Library/Caches/ms-playwright")
      : process.platform === "win32" ? path.join(process.env.LOCALAPPDATA ?? homedir(), "ms-playwright")
        : path.join(homedir(), ".cache/ms-playwright"));
  if (!existsSync(cache)) return null;
  const revisions = readdirSync(cache).filter((name) => name.startsWith("chromium_headless_shell-")).sort((left, right) => Number(right.split("-")[1]) - Number(left.split("-")[1]));
  const find = (directory, depth = 0) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isFile() && /^(chrome-headless-shell|headless_shell)(\.exe)?$/.test(entry.name)) return file;
      if (entry.isDirectory() && depth < 2) {
        const found = find(file, depth + 1);
        if (found) return found;
      }
    }
    return null;
  };
  for (const revision of revisions) {
    const found = find(path.join(cache, revision));
    if (found) return found;
  }
  return null;
}

/** Launch a headless Chromium: VIDEO_CHROME, then Playwright's own, a cached one, or Google Chrome. */
export async function launch() {
  const { chromium } = await import("playwright-core");
  const attempts = [];
  if (process.env.VIDEO_CHROME) attempts.push({ executablePath: process.env.VIDEO_CHROME });
  attempts.push({});
  const cached = cachedHeadlessShell();
  if (cached) attempts.push({ executablePath: cached });
  attempts.push({ channel: "chrome" });
  let failure;
  for (const options of attempts) {
    try { return await chromium.launch(options); } catch (error) { failure = error; }
  }
  throw new Error(`No Chromium could be launched. Run "npx playwright-core install chromium-headless-shell" or set VIDEO_CHROME to a Chrome executable.\n${String(failure?.message).split("\n")[0]}`);
}

/** Write build/icons.js with only the Lucide icons the stage uses. */
export function writeIcons() {
  const used = new Set();
  for (const file of ["index.html", "scenes.js"]) {
    const source = readFileSync(file, "utf8");
    for (const match of source.matchAll(/data-i="([a-z0-9-]+)"/g)) used.add(match[1]);
    for (const match of source.matchAll(/\bicon\(\s*["']([a-z0-9-]+)["']\s*\)/g)) used.add(match[1]);
    for (const match of source.matchAll(/\/\/ icons: ([a-z0-9, -]+)/g)) for (const name of match[1].split(",")) used.add(name.trim());
  }
  const set = JSON.parse(readFileSync(createRequire(import.meta.url).resolve("@iconify-json/lucide/icons.json"), "utf8"));
  const icons = {}, unknown = [];
  for (const name of [...used].filter(Boolean).sort()) {
    const body = set.icons[name]?.body ?? set.icons[set.aliases?.[name]?.parent]?.body;
    if (body) icons[name] = body; else unknown.push(name);
  }
  if (unknown.length) throw new Error(`Unknown Lucide icon(s): ${unknown.join(", ")}. See https://lucide.dev/icons for the names.`);
  mkdirSync("build", { recursive: true });
  writeFileSync("build/icons.js", `window.ICONS = ${JSON.stringify(icons)};\n`);
}

/** Open the stage in a page of the given browser and wait until it can render any instant. */
export async function openStage(browser, { scale = 1 } = {}) {
  if (!existsSync("build/timeline.js") || !existsSync("build/timeline.json")) throw new Error("build/timeline.js is missing: run node timeline.mjs first.");
  const page = await browser.newPage({ viewport: frameOf(JSON.parse(readFileSync("build/timeline.json", "utf8"))), deviceScaleFactor: scale });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto(pathToFileURL(path.resolve("index.html")).href);
  await page.waitForFunction("window.READY === true || typeof window.STAGE_ERROR === 'string'", null, { timeout: 30000 }).catch(() => {});
  const state = await page.evaluate(() => ({ ready: window.READY === true, error: window.STAGE_ERROR ?? null }));
  if (!state.ready) throw new Error(`The stage did not start: ${state.error ?? errors.join("; ") ?? "timeout"}`);
  return { page, errors };
}

export const newer = (file, than) => existsSync(file) && statSync(file).mtimeMs >= statSync(than).mtimeMs;
