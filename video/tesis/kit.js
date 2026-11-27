// Stage kit: the engine behind every scene. It is the same for every video, so keep per-video
// code out of it: scenes are drawn in index.html and animated in scenes.js.
//
// The stage is a page of the video's frame (1920x1080, or 1080x1920 when the script asks for
// the vertical format) driven by a deterministic timeline. scenes.js registers one function
// with Stage.define(); that function returns render(t), which places every element from the
// time alone. Because nothing depends on a clock or on earlier frames, the stage can be
// captured frame by frame, in any order, and always gives the same picture.
(() => {
  const stage = document.getElementById("stage");
  const T = window.TIMELINE;
  // The frame comes from the timeline, which takes it from OPTIONS.format in script.mjs.
  const W = T?.width ?? 1920, H = T?.height ?? 1080;
  if (T?.format && T.format !== "landscape") stage.classList.add(`stage--${T.format}`);
  let setup = null;
  window.Stage = { define(fn) { setup = fn; } };

  const q = (name) => {
    const el = stage.querySelector(`[data-el="${name}"]`);
    if (!el) throw new Error(`No element with data-el="${name}"`);
    return el;
  };
  const qa = (selector, root = stage) => [...root.querySelectorAll(selector)];
  const make = (tag, className = "", html = "") => {
    const el = document.createElement(tag);
    el.className = className;
    el.innerHTML = html;
    return el;
  };
  const icon = (name) => {
    if (!window.ICONS?.[name]) throw new Error(`Icon "${name}" is not in build/icons.js. Use it as icon("${name}") or data-i="${name}" so it is collected.`);
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[name]}</svg>`;
  };

  // ---------- time ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: (x) => x,
    out: (x) => 1 - Math.pow(1 - x, 3),
    expo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
    inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  };
  /** Progress from 0 to 1 of a move that starts at `start` and lasts `dur` seconds. */
  const p = (t, start, dur, ease = E.out) => ease(clamp((t - start) / dur));
  /** Fade and settle an element: k is its progress; y, x, s and blur are where it comes from. */
  function show(el, k, { y = 26, x = 0, s = 1, blur = 0 } = {}) {
    el.style.opacity = String(k);
    el.style.transform = `translate(${(1 - k) * x}px, ${(1 - k) * y}px) scale(${lerp(s, 1, k)})`;
    if (blur) el.style.filter = k < 0.98 ? `blur(${(1 - k) * blur}px)` : "none";
  }
  const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const rgba = (c) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;
  /** Bring in words one by one, with the soft blur that headlines use. */
  const wordIn = (els, t, start, step = 0.12, dur = 0.75) =>
    els.forEach((el, i) => show(el, p(t, start + i * step, dur, E.expo), { y: 34, blur: 10 }));
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  // ---------- voice ----------
  const norm = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim().split(/\s+/);
  const cues = []; // every cue the scenes resolved, for the review tools
  /** The second at which the voice says `phrase` in a clip (its nth occurrence, from 0). */
  function at(clipId, phrase, nth = 0) {
    const clip = T.clips[clipId];
    if (!clip) throw new Error(`Unknown clip "${clipId}"`);
    const want = norm(phrase);
    let seen = 0;
    for (let i = 0; i <= clip.words.length - want.length; i++) {
      if (want.every((w, k) => clip.words[i + k].w === w) && seen++ === nth) {
        cues.push({ clip: clipId, scene: clip.scene, phrase, t: clip.words[i].s });
        return clip.words[i].s;
      }
    }
    throw new Error(`Clip ${clipId} does not say "${phrase}"${nth ? ` ${nth + 1} times` : ""}. It says: ${clip.text}`);
  }
  const S = Object.fromEntries((T?.scenes ?? []).map((s) => [s.id, s]));
  const sceneEls = Object.fromEntries(qa("[data-scene]").map((el) => [el.dataset.scene, el]));
  const lastScene = T?.scenes.at(-1)?.id;
  /** Show a scene during its span and fade it out at the end. Returns whether to draw it. */
  function scene(id, t) {
    const span = S[id], el = sceneEls[id];
    if (!span) throw new Error(`Scene "${id}" is not in the timeline. Scenes: ${Object.keys(S).join(", ")}`);
    if (!el) throw new Error(`index.html has no <section data-scene="${id}">`);
    const on = t >= span.start && t < span.end + 0.02;
    el.style.visibility = on ? "visible" : "hidden";
    if (on) el.style.opacity = String(id === lastScene ? 1 : 1 - p(t, span.end - 0.6, 0.55, E.inOut));
    return on;
  }

  // ---------- components ----------
  /** A row with a pending state that turns into its done state (.pending / .done children). */
  function flip(row, k) {
    qa(".pending", row).forEach((el) => (el.style.opacity = String(1 - k)));
    qa(".done", row).forEach((el) => (el.style.opacity = String(k)));
  }
  const DOUBT = { bg: [240, 178, 122, 0.12], line: [240, 178, 122, 0.5] };
  const SOLVED = { bg: [168, 17, 204, 0.24], line: [224, 140, 245, 0.55] };
  /** A .doubt pill: k = 0 is the open question, k = 1 the answered one. */
  function resolve(el, k) {
    el.style.background = rgba(mix(DOUBT.bg, SOLVED.bg, k));
    el.style.boxShadow = `inset 0 0 0 1.5px ${rgba(mix(DOUBT.line, SOLVED.line, k))}`;
    el.querySelector(".d-q").style.opacity = String(1 - k);
    el.querySelector(".d-ok").style.opacity = String(k);
  }
  /** Reveal a text as if it were typed: `typed` shows it, `rest` keeps its room. k is the progress. */
  function type(typed, rest, text, k) {
    const count = Math.round(text.length * clamp(k));
    typed.textContent = text.slice(0, count);
    rest.textContent = text.slice(count);
  }
  /** Put an element just below another one, whatever height its content gave it. */
  const below = (el, ref, gap = 24) => (el.style.top = `${ref.offsetTop + ref.offsetHeight + gap}px`);
  /** A deterministic random source, so the same seed always builds the same picture. */
  function random(seed = 11) {
    let state = seed;
    return () => (state = (state * 16807) % 2147483647) / 2147483647;
  }
  /**
   * Fill a .wall with message bubbles. `icons` lists the avatar icons and their share, such as
   * [["phone", 0.3], ["message-circle", 0.4], ["mail", 0.3]]. Returns the bubbles in the order
   * they should appear.
   */
  function wall(container, { cols = W > H ? 10 : 6, rows = W > H ? 8 : 14, seed = 11, icons = [["user", 1]] } = {}) {
    const rnd = random(seed), cw = 208, ch = 124;
    const ox = (W + 80 - cols * cw) / 2, oy = (H + 80 - rows * ch) / 2;
    const bubbles = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let roll = rnd(), kind = icons[0][0];
        for (const [name, share] of icons) { if (roll < share) { kind = name; break; } roll -= share; }
        const x = ox + c * cw + (r % 2 ? cw / 2 : 0) - cw / 4 + (rnd() - 0.5) * 24;
        const y = oy + r * ch + (rnd() - 0.5) * 18;
        const el = make("div", "gb", `<span class="gb-av"><span class="ic">${icon(kind)}</span></span><span class="gb-body"><i></i><i></i></span>`);
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        container.appendChild(el);
        bubbles.push({ el, order: rnd() });
      }
    }
    return bubbles.sort((left, right) => left.order - right.order);
  }

  // ---------- captions ----------
  /**
   * The captions of the timeline (OPTIONS.captions in script.mjs): the line being said, its
   * words lit as the voice reaches them. They go in the element with data-el="captions" when the
   * page has one, and over everything otherwise. Returns the function that draws them at t.
   */
  function captions() {
    if (!T.captions?.length) return () => {};
    const container = stage.querySelector('[data-el="captions"]') ?? stage.appendChild(make("div", "captions"));
    const lines = T.captions.map((line) => {
      const el = make("p", "cline"), text = el.appendChild(make("span", "cline-text"));
      const spans = line.words.map((word) => {
        const span = make("span", "cword");
        span.textContent = word.t;
        text.append(span, " ");
        return span;
      });
      container.appendChild(el);
      return { ...line, el, spans };
    });
    return (t) => {
      for (const line of lines) {
        const on = t >= line.s && t < line.e;
        line.el.style.visibility = on ? "visible" : "hidden";
        if (!on) continue;
        const k = p(t, line.s, 0.2, E.out);
        line.el.style.opacity = String(k * (1 - p(t, line.e - 0.1, 0.1, E.lin)));
        line.el.style.transform = `translateY(${((1 - k) * 14).toFixed(2)}px)`;
        line.words.forEach((word, index) => {
          const said = t >= word.s - 0.05;
          const now = said && (index === line.words.length - 1 ? t < word.e + 0.25 : t < line.words[index + 1].s - 0.05);
          line.spans[index].className = `cword${said ? " cword--said" : ""}${now ? " cword--now" : ""}`;
        });
      }
    };
  }

  // ---------- markup helpers ----------
  const LOGO = {
    text: "m 110.78632,43.678827 c -3.07059,0 -5.17764,1.272249 -6.32117,3.816748 -0.59295,1.344654 -0.88942,3.061674 -0.88942,5.15106 V 70.954614 H 94.554562 V 37.193458 h 8.735298 v 4.933844 c 1.1647,-1.737705 2.26588,-2.989268 3.30353,-3.754687 1.86353,-1.365341 4.2247,-2.048011 7.08353,-2.048011 3.57882,0 6.50117,0.920571 8.76705,2.761713 2.28706,1.820454 3.43059,4.851097 3.43059,9.091929 v 22.776368 h -9.2753 V 50.38141 c 0,-1.779081 -0.24353,-3.144422 -0.7306,-4.096023 -0.88941,-1.737707 -2.58352,-2.60656 -5.08235,-2.60656 z m 39.29293,20.976601 v 6.609491 l -4.28823,0.155157 c -4.27764,0.144806 -7.19999,-0.57924 -8.76706,-2.172137 -1.01646,-1.013663 -1.52469,-2.57553 -1.52469,-4.685603 V 43.740888 h -4.82824 v -6.299187 h 4.82824 v -9.433263 h 8.95764 v 9.433263 h 5.62234 v 6.299187 h -5.62234 v 17.873553 c 0,1.386029 0.18001,2.254882 0.54003,2.60656 0.36001,0.330993 1.46119,0.49649 3.30353,0.49649 h 0.85766 c 0.31767,-0.02071 0.62473,-0.0414 0.92118,-0.06206 z m 34.68706,-23.241826 c 2.92235,3.578847 4.38353,7.809335 4.38353,12.691464 0,4.964877 -1.46118,9.216052 -4.38353,12.753525 -2.92235,3.516787 -7.35881,5.275181 -13.3094,5.275181 -5.95059,0 -10.38707,-1.758394 -13.30942,-5.275181 -2.92235,-3.537473 -4.38352,-7.788648 -4.38352,-12.753525 0,-4.882129 1.46117,-9.112617 4.38352,-12.691464 2.92235,-3.578848 7.35883,-5.368272 13.30942,-5.368272 5.95059,0 10.38705,1.789424 13.3094,5.368272 z m -13.34117,2.110073 c -2.64706,0 -4.69059,0.920571 -6.13059,2.761712 -1.41882,1.820454 -2.12823,4.427014 -2.12823,7.819679 0,3.392665 0.70941,6.009569 2.12823,7.850711 1.44,1.841141 3.48353,2.761712 6.13059,2.761712 2.64706,0 4.68,-0.920571 6.09882,-2.761712 1.41882,-1.841142 2.12823,-4.458046 2.12823,-7.850711 0,-3.392665 -0.70941,-5.999225 -2.12823,-7.819679 -1.41882,-1.841141 -3.45176,-2.761712 -6.09882,-2.761712 z m 53.20587,-2.761712 c 2.79529,2.916864 4.19294,7.199069 4.19294,12.846615 0,5.957851 -1.37647,10.498644 -4.12942,13.622379 -2.73176,3.123734 -6.25764,4.685601 -10.57764,4.685601 -2.75294,0 -5.04,-0.672327 -6.86117,-2.01698 -0.9953,-0.744731 -1.96942,-1.830798 -2.92236,-3.258199 l 0,18.352621 -8.95764,3.75e-4 0,-47.862979 h 8.67176 v 4.995906 c 0.97412,-1.468775 2.01177,-2.627246 3.11294,-3.475412 2.01177,-1.510149 4.40471,-2.265224 7.17883,-2.265224 4.04471,0 7.47529,1.458432 10.29176,4.375297 z m -5.14588,13.281042 c 0,-2.60656 -0.61412,-4.913158 -1.84236,-6.919795 -1.20705,-2.006637 -3.17646,-3.009956 -5.90822,-3.009956 -3.28235,0 -5.53765,1.520493 -6.76589,4.561479 -0.63529,1.613585 -0.95294,3.661596 -0.95294,6.144035 0,3.930527 1.06941,6.692239 3.20824,8.285136 1.27058,0.930915 2.77411,1.396372 4.51059,1.396372 2.51999,0 4.43646,-0.951602 5.7494,-2.854805 1.33412,-1.903202 2.00118,-4.437357 2.00118,-7.602466 z m 25.18941,-16.911609 v 33.823218 h -9.17999 V 37.131396 Z m 0,-12.194976 v 8.161015 h -9.17999 V 24.93642 Z m 39.61058,46.018194 h -11.27648 l -5.97175,-10.146965 -6.00353,10.146965 H 250.04277 L 261.85924,53.825792 250.55101,37.193458 h 11.08588 l 5.78117,9.805629 5.65411,-9.805629 h 10.76824 L 272.46864,53.67064 Z",
    target: "m 49.50026,14 a 35.500099,35.5 0 0 0 -35.500259,35.500159 35.500099,35.5 0 0 0 0.194821,3.713985 l 13.805397,-3.698999 a 21.50006,21.5 0 0 1 0,-0.01499 21.50006,21.5 0 0 1 21.500041,-21.49998 21.50006,21.5 0 0 1 21.500039,21.49998 21.50006,21.5 0 0 1 -21.500039,21.499979 21.50006,21.5 0 0 1 -0.01602,0 l -3.69901,13.805359 a 35.500099,35.5 0 0 0 3.71503,0.19482 A 35.500099,35.5 0 0 0 85,49.500159 35.500099,35.5 0 0 0 49.50026,14 Z",
    arrow: "m 49.500872,49.498732 -17.145775,4.594549 -17.145768,4.594555 7.601621,7.601605 -8.277033,8.277014 9.899157,9.899648 8.277044,-8.277529 7.601621,7.601605 4.594563,-17.145727 z",
  };
  function decorate() {
    // <i class="ic" data-i="bot"></i> becomes that Lucide icon.
    qa(".ic[data-i]").forEach((el) => (el.innerHTML = icon(el.dataset.i)));
    // data-words="Review *everything,* | not a sample." becomes one <span class="w"> per word:
    // *...* marks the accent and | a line break.
    qa("[data-words]").forEach((el) => {
      let accent = false;
      el.dataset.words.split("|").forEach((line, li) => {
        if (li) el.appendChild(document.createElement("br"));
        line.trim().split(/\s+/).forEach((raw) => {
          const marks = (raw.match(/\*/g) || []).length;
          const span = make("span", `w${accent || marks > 0 ? " accent" : ""}`);
          span.textContent = raw.replace(/\*/g, "");
          if (marks % 2) accent = !accent;
          el.appendChild(span);
        });
      });
    });
    // <svg class="logo" data-logo></svg> becomes the Ontopix logo.
    qa("svg[data-logo]").forEach((svg) => {
      svg.setAttribute("viewBox", "0 0 297 99");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = `<path fill="#f3ece6" d="${LOGO.text}"/><path fill="#e08cf5" d="${LOGO.target}"/><path fill="#f3ece6" d="${LOGO.arrow}"/>`;
    });
  }

  // ---------- start ----------
  async function start() {
    if (!T) throw new Error("build/timeline.js is missing: run node timeline.mjs");
    if (!setup) throw new Error("scenes.js must call Stage.define(...)");
    await document.fonts.ready;
    await Promise.all(['400 40px "Newsreader Variable"', 'italic 400 40px "Newsreader Variable"', '400 40px "Instrument Sans"', '500 40px "Instrument Sans"', '600 40px "Instrument Sans"', '400 40px "IBM Plex Mono"', '500 40px "IBM Plex Mono"']
      .map((font) => document.fonts.load(font, "áéíóúñ¿?")));
    decorate();
    for (const id of Object.keys(sceneEls)) if (!S[id]) throw new Error(`index.html has a scene "${id}" that no clip in script.mjs uses`);
    const words = (name) => qa(".w", q(name));
    const render = setup({ T, S, W, H, q, qa, words, make, icon, clamp, lerp, E, p, show, mix, rgba, wordIn, mmss, at, scene, flip, resolve, type, below, random, wall });
    if (typeof render !== "function") throw new Error("Stage.define(fn): fn must return render(t)");
    const drawCaptions = captions();
    window.DURATION = T.duration;
    window.CUES = cues;
    window.renderAt = (t) => {
      const seconds = clamp(t, 0, T.duration);
      render(seconds);
      drawCaptions(seconds);
    };

    const params = new URLSearchParams(location.search);
    window.renderAt(Number(params.get("t") || 0));
    if (params.has("play")) {
      // Preview in a browser (index.html?play): the soundtrack is the clock. Click or press
      // space to play and pause; the arrow keys jump two seconds.
      const fit = () => {
        stage.style.transformOrigin = "0 0";
        stage.style.transform = `scale(${Math.min(innerWidth / W, innerHeight / H)})`;
      };
      addEventListener("resize", fit);
      fit();
      const audio = new Audio("build/soundtrack.m4a");
      audio.currentTime = Number(params.get("t") || 0);
      const toggle = () => (audio.paused ? audio.play() : audio.pause());
      addEventListener("click", toggle);
      addEventListener("keydown", (event) => {
        if (event.code === "Space") { event.preventDefault(); toggle(); }
        if (event.code === "ArrowRight") audio.currentTime += 2;
        if (event.code === "ArrowLeft") audio.currentTime -= 2;
      });
      const tick = () => { window.renderAt(audio.currentTime); requestAnimationFrame(tick); };
      tick();
    }
    window.READY = true;
  }
  addEventListener("load", () => start().catch((error) => {
    window.STAGE_ERROR = error.message;
    document.body.insertAdjacentText("afterbegin", `Stage error: ${error.message}`);
    throw error;
  }));
})();
