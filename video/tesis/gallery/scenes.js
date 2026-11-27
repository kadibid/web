// Pattern gallery: one working scene per pattern of the stage kit. Read a block to see how a
// pattern is timed, then copy its markup from index.html and its block from here.
Stage.define(({ T, S, q, qa, words, make, icon, clamp, lerp, E, p, show, mix, rgba, wordIn, mmss, at, scene, flip, resolve, type, below, wall }) => {
  // number
  const number = { num: words("nb-num"), line: words("nb-line"), tickets: qa("[data-ticket]"),
    c: { num: at("g01", "one in four"), tickets: at("g01", "tickets"), solved: at("g01", "is solved"), without: at("g01", "without a person"), and: at("g01", "and it did not") } };

  // wall
  // icons: phone, message-circle, mail
  const bubbles = wall(q("wl-wall"), { icons: [["phone", 0.3], ["message-circle", 0.4], ["mail", 0.3]] });
  const floats = [[150, 150], [1180, 120], [640, 250], [100, 720], [1240, 770], [620, 880]].map(([x, y], i) => {
    const el = make("div", "float", `<span class="av"><span class="ic">${icon("user")}</span></span><p class="bubble">When does my order arrive?</p>`);
    el.style.cssText = `left:${x}px; top:${y}px; scale:${[1, 0.92, 0.84, 0.9, 1, 0.86][i]};`;
    q("wl-floats").appendChild(el);
    return el;
  });
  const wl = { chans: qa("[data-chan]"),
    c: { chans: [at("g02", "phone"), at("g02", "chat"), at("g02", "email")], every: at("g02", "every day"), same: at("g02", "the same questions"), whoever: at("g02", "and whoever") } };

  // dial
  const dial = { caps: qa("[data-cap]"), c: [at("g03", "a person"), at("g03", "waits under"), at("g03", "and quality")] };

  // draft
  const DRAFT = "Hi. I have checked your order: it shipped on Tuesday.";
  q("dr-rest").textContent = DRAFT;
  below(q("dr-note"), q("dr-conv"), 22);
  q("dr-mode").style.left = `${q("dr-date").offsetLeft + q("dr-date").offsetWidth + 34}px`;
  const dr = { steps: qa("[data-step]"),
    c: { hero: at("g04", "an agent arrived"), first: at("g04", "at first"), drafted: at("g04", "only drafted"), person: at("g04", "a person reviewed"), steps: [at("g04", "reviewed it"), at("g04", "corrected it"), at("g04", "sent it")] } };

  // ribbon
  const MONTHS = ["FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP"];
  const monthX = (i) => 360 + (i * 1200) / (MONTHS.length - 1);
  const months = MONTHS.map((name, i) => {
    const label = make("p", "month", name);
    label.style.left = `${monthX(i)}px`;
    label.style.top = "660px";
    q("rb-months").appendChild(label);
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", monthX(i));
    dot.setAttribute("cy", 620);
    dot.setAttribute("stroke-width", 3);
    q("rb-dots").appendChild(dot);
    return { label, dot };
  });
  const rb = { c: { measured: at("g05", "measured"), adjusted: at("g05", "adjusted"), later: at("g05", "months later"), delegated: at("g05", "delegated") } };

  // doubts
  const doubts = { cards: qa("[data-q]"), c: [0, 1, 2, 3].map((n) => at("g06", "what if", n)) };

  // source
  const so = { rows: qa("[data-so]"), wires: qa("[data-wire]"), knows: qa("[data-know]"),
    c: { answers: at("g07", "it answers"), knowledge: at("g07", "approved knowledge"), knows: [at("g07", "what the source says"), at("g07", "what can be deduced"), at("g07", "what is not known")] } };
  {
    const card = q("so-card"), x0 = card.offsetLeft + card.offsetWidth, y0 = card.offsetTop + card.offsetHeight / 2;
    so.wires.forEach((wire, i) => {
      const know = so.knows[i], y1 = know.offsetTop + know.offsetHeight / 2;
      wire.setAttribute("d", `M ${x0 + 14} ${y0} C ${x0 + 110} ${y0}, ${know.offsetLeft - 110} ${y1}, ${know.offsetLeft - 14} ${y1}`);
    });
  }

  // track
  const WEEKS = 8;
  q("tr-rows").innerHTML = `<div class="track-head">${Array.from({ length: WEEKS }, (_, i) => `<span>W${i + 1}</span>`).join("")}</div>`
    + ["Answers", "Closures", "Handoffs"].map((label) => `<div class="track-row"><b>${label}</b><span class="track-cells">${`<span class="track-cell"><span class="ic">${icon("check")}</span></span>`.repeat(WEEKS)}</span></div>`).join("");
  const tr = { rows: qa(".track-row").map((row) => ({ row, cells: qa(".track-cell", row) })), loop: qa("[data-loop]"),
    c: { week: at("g08", "every week"), rows: [at("g08", "the answers"), at("g08", "the closures"), at("g08", "the handoffs")], gains: at("g08", "it only gains"), evidence: at("g08", "when the evidence") } };

  // stairs
  const STEPS = [
    { name: "Informative", desc: "Catalogue and policies", level: "Level 1" },
    { name: "Contextual", desc: "Looks up each customer's order", level: "Level 2", flag: ["now", "Today"] },
    { name: "Operational", desc: "Creates orders and logs incidents", level: "Level 3", flag: ["doing", "Next"], cls: "doing" },
    { name: "Orchestrator", desc: "", level: "Level 4", cls: "later" },
    { name: "Governed autonomy", desc: "", level: "Level 5", cls: "later" },
  ];
  const stepX = (i) => 150 + i * 330, stepY = (i) => 900 - i * 88;
  const steps = STEPS.map((step, i) => {
    const el = make("div", `step${step.cls ? ` step--${step.cls}` : ""}`, `
      <div class="step-body">${step.flag ? `<span class="step-flag step-flag--${step.flag[0]}">${step.flag[1]}</span>` : ""}<p class="step-name">${step.name}</p>${step.desc ? `<p class="step-desc">${step.desc}</p>` : ""}</div>
      <div class="step-line"></div><p class="step-level">${step.level}</p>`);
    el.style.left = `${stepX(i)}px`;
    el.style.top = `${stepY(i)}px`;
    q("st-steps").appendChild(el);
    return { line: el.querySelector(".step-line"), body: el.querySelector(".step-body"), level: el.querySelector(".step-level"), flag: el.querySelector(".step-flag") };
  });
  const walkerAt = (i) => [stepX(i) + 262, stepY(i) - 2];
  const st = { c: { first: at("g09", "first"), then: at("g09", "then"), today: at("g09", "where it is today"), next: at("g09", "next") } };

  // stats
  const ss = { stats: qa("[data-stat]"), links: qa("[data-link]"),
    c: { stats: [at("g10", "one in four"), at("g10", "more than a hundred"), at("g10", "requests a day") + 0.6], links: [at("g10", "the agent takes"), at("g10", "the team is free"), at("g10", "and whoever asks")] } };

  // ways
  const wy = { ways: qa("[data-way]"), c: [at("g11", "taking load"), at("g11", "and measuring")] };

  // end
  const en = { q: words("en-q"), ghosts: qa("[data-ghost]"), title: words("en-title"),
    c: { now: at("g12", "now think"), which: at("g12", "which question"), every: at("g12", "every day"), start: at("g12", "start there") } };

  return (t) => {
    // number: the figure, the tickets it stands for, then a statement takes its place.
    if (scene("number", t)) {
      const c = number.c;
      show(q("nb-brand"), p(t, 0.25, 0.9, E.expo), { y: 16 });
      wordIn(number.num, t, c.num - 0.3, 0.13, 0.7);
      number.tickets.forEach((ticket, i) => show(ticket, p(t, c.tickets - 0.25 + i * 0.09, 0.55, E.expo), { y: 18, s: 0.9 }));
      const taken = p(t, c.solved + 0.1, 0.5, E.inOut);
      q("nb-human").style.opacity = String(1 - taken);
      q("nb-bot").style.opacity = String(taken);
      q("nb-av").style.background = rgba(mix([243, 236, 230, 0.08], [168, 17, 204, 0.28], taken));
      q("nb-body").style.background = rgba(mix([243, 236, 230, 0.07], [168, 17, 204, 0.26], taken));
      q("nb-body").style.boxShadow = `inset 0 0 0 1px rgba(224, 140, 245, ${0.4 * taken})`;
      show(q("nb-check"), p(t, c.solved + 0.35, 0.45, E.expo), { y: 0, s: 0.4 });
      show(q("nb-sub"), p(t, c.without - 0.35, 0.8, E.expo), { y: 18 });
      const out = p(t, c.and - 0.6, 0.5, E.inOut);
      q("nb-a").style.opacity = String(1 - out);
      q("nb-a").style.transform = `translateY(${-out * 30}px)`;
      wordIn(number.line, t, c.and + 0.3, 0.12, 0.7);
    }

    // wall: the wall fills while plates state the point; then it dims around one message.
    if (scene("wall", t)) {
      const c = wl.c, s0 = S.wall.start;
      const drift = clamp((t - s0) / (S.wall.end - s0));
      q("wl-wall").style.transform = `translate(${-60 * drift}px, ${-28 * drift}px) scale(${1 + 0.04 * drift})`;
      const dim = p(t, c.whoever - 0.4, 1.1, E.inOut);
      const trickle = 16;
      bubbles.forEach((bubble, i) => {
        const when = i < trickle ? lerp(s0 + 0.4, c.every - 0.4, i / trickle) : lerp(c.every - 0.2, c.every + 2.3, Math.pow((i - trickle) / (bubbles.length - trickle), 0.7));
        const k = p(t, when, 0.6, E.expo);
        bubble.el.style.opacity = String(k * (1 - 0.88 * dim));
        bubble.el.style.transform = `scale(${lerp(0.6, 1, k)})`;
      });
      const inA = p(t, s0 + 0.35, 0.9, E.expo), outA = p(t, c.every - 0.6, 0.5, E.inOut);
      q("wl-a").style.opacity = String(inA * (1 - outA));
      c.chans.forEach((cue, i) => show(wl.chans[i], p(t, cue - 0.1, 0.55, E.expo), { y: 14, s: 0.9 }));
      const inB = p(t, c.every - 0.05, 0.9, E.expo), outB = p(t, c.whoever - 0.5, 0.5, E.inOut);
      q("wl-b").style.opacity = String(inB * (1 - outB));
      floats.forEach((el, i) => {
        const k = p(t, c.same + i * 0.3, 0.5, E.expo);
        el.style.opacity = String(k * (1 - outB));
        el.style.transform = `translateY(${(1 - k) * 22}px)`;
      });
      const waiting = c.whoever - 0.1;
      show(q("wl-alert"), p(t, waiting, 0.8, E.expo), { y: 26, s: 0.94 });
      q("wl-clock").textContent = mmss(clamp((t - waiting) / (S.wall.end - 0.5 - waiting)) * 180);
      q("wl-c").style.opacity = String(p(t, c.whoever + 0.5, 0.9, E.expo));
    }

    // dial: each pill on its phrase; the ring sweeps and counts on the second one.
    if (scene("dial", t)) {
      const s0 = S.dial.start;
      show(q("dl-tag"), p(t, s0 + 0.2, 0.8, E.expo), { y: 14 });
      show(q("dl-title"), p(t, s0 + 0.35, 0.9, E.expo));
      dial.c.forEach((cue, i) => show(dial.caps[i], p(t, cue - 0.15, 0.7, E.expo), { y: 22, s: 0.94 }));
      show(q("dl-ring"), p(t, dial.c[1] - 0.2, 0.8, E.expo), { y: 0, s: 0.9 });
      const sweep = p(t, dial.c[1], 1.6, E.inOut), around = 2 * Math.PI * 220;
      q("dl-arc").setAttribute("stroke-dasharray", `${around * sweep} ${around}`);
      q("dl-num").textContent = mmss(180 * sweep);
    }

    // draft: a character arrives; then its draft is typed, corrected and sent by a person.
    if (scene("draft", t)) {
      const c = dr.c;
      show(q("dr-date"), p(t, S.draft.start + 0.2, 0.8, E.expo), { y: 12 });
      const hero = p(t, c.hero - 0.35, 0.9, E.expo);
      show(q("dr-hero"), hero, { y: 30, s: 0.94 });
      q("dr-hero").style.opacity = String(hero * (1 - p(t, c.first - 0.4, 0.4, E.inOut)));
      show(q("dr-conv"), p(t, c.first, 0.8, E.expo), { y: 40 });
      show(q("dr-m1"), p(t, c.first + 0.25, 0.55, E.expo), { y: 18 });
      show(q("dr-draft"), p(t, c.drafted - 0.25, 0.6, E.expo), { y: 18 });
      type(q("dr-typed"), q("dr-rest"), DRAFT, p(t, c.drafted + 0.05, c.person - c.drafted - 0.35, E.lin));
      show(q("dr-team"), p(t, c.person - 0.25, 0.8, E.expo), { y: 40 });
      dr.steps.forEach((row, i) => {
        show(row, p(t, c.person + 0.1 + i * 0.12, 0.5, E.expo), { y: 14 });
        flip(row, p(t, c.steps[i] + 0.15, 0.4, E.inOut));
      });
      q("dr-add").style.opacity = String(p(t, c.steps[1] + 0.1, 0.45, E.out));
      q("dr-add").style.backgroundSize = `${p(t, c.steps[1] + 0.15, 0.7, E.inOut) * 100}% 100%`;
      const sent = p(t, c.steps[2] + 0.25, 0.6, E.inOut);
      q("dr-draft").style.background = rgba(mix([168, 17, 204, 0.1], [243, 236, 230, 0.12], sent));
      q("dr-draft").style.borderColor = `rgba(224, 140, 245, ${0.65 * (1 - sent)})`;
      q("dr-l1").style.opacity = String(1 - sent);
      q("dr-l2").style.opacity = String(sent);
      show(q("dr-note"), p(t, c.steps[2] + 0.6, 0.6, E.expo), { y: 8 });
      show(q("dr-caption"), p(t, c.steps[2] + 0.9, 0.9, E.expo));
      show(q("dr-mode"), p(t, c.steps[2] + 1.3, 0.6, E.expo), { y: 0, s: 0.7 });
    }

    // ribbon: a line travels through the months while the headline builds.
    if (scene("ribbon", t)) {
      const c = rb.c, s0 = S.ribbon.start;
      const travel = p(t, s0 + 0.5, c.later + 0.7 - (s0 + 0.5), E.inOut);
      q("rb-line").setAttribute("x2", lerp(360, 1560, travel));
      months.forEach(({ label, dot }, i) => {
        const reached = travel >= i / (MONTHS.length - 1) - 0.005 && t > s0 + 0.5;
        label.style.opacity = String(p(t, s0 + 0.3 + i * 0.05, 0.6, E.expo));
        label.style.color = reached ? "#e08cf5" : "";
        dot.setAttribute("r", reached ? 11 : 8);
        dot.setAttribute("fill", reached ? "#e08cf5" : "#140c16");
        dot.setAttribute("stroke", reached ? "#e08cf5" : "rgba(243,236,230,0.35)");
        dot.style.opacity = label.style.opacity;
      });
      show(q("rb-w1"), p(t, c.measured - 0.15, 0.75, E.expo), { y: 34, blur: 10 });
      show(q("rb-w2"), p(t, c.adjusted - 0.15, 0.75, E.expo), { y: 34, blur: 10 });
      show(q("rb-w3"), p(t, c.delegated - 0.2, 0.75, E.expo), { y: 34, blur: 10 });
      show(q("rb-from"), p(t, s0 + 0.6, 0.7, E.expo), { y: 12 });
      show(q("rb-to"), p(t, c.later + 0.6, 0.7, E.expo), { y: 12 });
    }

    // doubts: one card per question, on the question.
    if (scene("doubts", t)) {
      show(q("db-title"), p(t, S.doubts.start + 0.3, 0.9, E.expo));
      doubts.cards.forEach((card, i) => show(card, p(t, doubts.c[i] - 0.1, 0.7, E.expo), { y: 26, s: 0.94 }));
    }

    // source: the question stays on top and resolves when its answer has been given.
    if (scene("source", t)) {
      const c = so.c;
      show(q("so-doubt"), p(t, S.source.start + 0.1, 0.7, E.expo), { y: 16 });
      resolve(q("so-doubt"), p(t, T.clips.g07.end - 0.45, 0.45, E.inOut));
      show(q("so-card"), p(t, c.answers - 0.6, 0.8, E.expo), { y: 40 });
      so.rows.forEach((row, i) => show(row, p(t, c.knowledge - 0.1 + i * 0.14, 0.5, E.expo), { y: 14 }));
      c.knows.forEach((cue, i) => {
        so.wires[i].setAttribute("stroke-dashoffset", 1 - p(t, cue - 0.35, 0.6, E.inOut));
        show(so.knows[i], p(t, cue - 0.05, 0.7, E.expo), { x: -24, y: 0 });
      });
    }

    // track: rows fill week by week; the loop and its condition follow.
    if (scene("track", t)) {
      const c = tr.c;
      show(q("tr-doubt"), p(t, S.track.start + 0.1, 0.7, E.expo), { y: 16 });
      resolve(q("tr-doubt"), p(t, T.clips.g08.end - 0.45, 0.45, E.inOut));
      show(q("tr-card"), p(t, c.week - 0.5, 0.8, E.expo), { y: 40 });
      tr.rows.forEach(({ row, cells }, i) => {
        show(row, p(t, c.rows[i] - 0.15, 0.5, E.expo), { y: 14 });
        cells.forEach((cell, week) => cell.style.setProperty("--k", p(t, c.rows[i] + 0.1 + week * 0.1, 0.35, E.out)));
      });
      tr.loop.forEach((el, i) => show(el, p(t, c.gains - 0.15 + i * 0.13, 0.55, E.expo), { y: 14, s: 0.9 }));
      show(q("tr-aside"), p(t, c.evidence - 0.2, 0.8, E.expo), { y: 16 });
      show(q("tr-back"), p(t, c.evidence + 0.9, 0.7, E.expo), { y: 16, s: 0.94 });
    }

    // stairs: the staircase is drawn faint first; each step lights up when it is named.
    if (scene("stairs", t)) {
      const c = st.c;
      show(q("st-title"), p(t, S.stairs.start + 0.3, 0.9, E.expo));
      const when = [c.first, c.then, c.next, c.next + 1.0, c.next + 1.2];
      steps.forEach(({ line, body, level }, i) => {
        const drawn = p(t, S.stairs.start + 0.7 + i * 0.24, 0.9, E.inOut);
        const k = p(t, when[i] - 0.15, 0.8, E.expo);
        show(body, k * (i > 2 ? 0.75 : 1), { y: 22 });
        line.style.transform = `scaleX(${drawn})`;
        line.style.opacity = String(lerp(0.3, 1, k));
        level.style.opacity = String(drawn * lerp(0.45, 1, k));
      });
      show(steps[1].flag, p(t, c.today - 0.05, 0.6, E.expo), { y: 8, s: 0.8 });
      show(steps[2].flag, p(t, c.next + 0.3, 0.6, E.expo), { y: 8, s: 0.8 });
      const hop = p(t, c.then + 0.15, 0.75, E.inOut), pop = p(t, c.first + 0.3, 0.5, E.expo);
      const [x0, y0] = walkerAt(0), [x1, y1] = walkerAt(1);
      q("st-walker").style.opacity = String(pop);
      q("st-walker").style.transform = `translate(${lerp(x0, x1, hop)}px, ${lerp(y0, y1, hop) - 70 * Math.sin(Math.PI * hop)}px) scale(${lerp(0.5, 1, pop)})`;
    }

    // stats: each figure on its phrase, counting up; then the chain, link by link.
    if (scene("stats", t)) {
      const c = ss.c;
      show(q("ss-head"), p(t, S.stats.start + 0.25, 0.8, E.expo), { y: 14 });
      ss.stats.forEach((stat, i) => show(stat, p(t, c.stats[i] - 0.2, 0.8, E.expo), { y: 26 }));
      q("ss-n").textContent = String(Math.round(100 * p(t, c.stats[1] - 0.1, 1.0, E.out)));
      const when = [c.links[0], c.links[1] - 0.3, c.links[1], c.links[2] - 0.3, c.links[2]];
      ss.links.forEach((el, i) => show(el, p(t, when[i] - 0.1, 0.7, E.expo), i % 2 ? { x: -16, y: 0 } : { y: 22, s: 0.96 }));
    }

    // ways: two cards, each when its idea is said.
    if (scene("ways", t)) {
      show(q("wy-title"), p(t, S.ways.start + 0.25, 0.9, E.expo));
      wy.c.forEach((cue, i) => show(wy.ways[i], p(t, cue - 0.25, 0.8, E.expo), { y: 40 }));
    }

    // end: the question and an empty bubble for the viewer's answer; then the closing card.
    if (scene("end", t)) {
      const c = en.c, turn = c.start + 1.25;
      const out = p(t, turn - 0.45, 0.45, E.inOut);
      q("en-a").style.opacity = String(1 - out);
      q("en-a").style.transform = `translateY(${-out * 30}px)`;
      show(q("en-tag"), p(t, c.now - 0.1, 0.7, E.expo), { y: 12 });
      wordIn(en.q.slice(0, 5), t, c.which - 0.15, 0.12);
      wordIn(en.q.slice(5), t, c.every - 0.15, 0.12);
      show(q("en-blank"), p(t, c.which + 0.55, 0.8, E.expo), { y: 28, s: 0.95 });
      q("en-caret").style.opacity = (t * 1.7) % 1 < 0.55 ? "1" : "0";
      en.ghosts.forEach((ghost, i) => {
        const k = p(t, c.every + 0.4 + i * 0.16, 0.6, E.expo);
        ghost.style.opacity = String(k * (0.9 - i * 0.25));
        ghost.style.transform = `translate(${(i + 1) * 20 * k}px, ${(i + 1) * 20 * k}px)`;
        ghost.style.zIndex = String(-i);
      });
      q("en-b").style.visibility = t >= turn ? "inherit" : "hidden";
      show(q("en-logo"), p(t, turn, 0.8, E.expo), { y: 16 });
      wordIn(en.title, t, turn + 0.15, 0.16);
      show(q("en-sub"), p(t, turn + 0.75, 0.8, E.expo), { y: 16 });
      show(q("en-url"), p(t, turn + 1.05, 0.8, E.expo), { y: 10 });
    }
  };
});
