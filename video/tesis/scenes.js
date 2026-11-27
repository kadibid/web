// Las escenas del vídeo de la tesis. kit.js llama a esta función una vez, con las tipografías y
// los iconos listos. Busca los elementos y las frases de la voz, y devuelve render(t), que coloca
// todo a partir del tiempo y de nada más. Cada entrada cuelga de una frase de la voz: at(clip, "frase").
Stage.define(({ T, S, q, qa, words, at, p, show, wordIn, scene, mix, rgba, lerp, clamp, E }) => {
  const start = (id) => T.clips[id].start;
  const end = (id) => T.clips[id].end;
  // Entra con k y sale con out (0 → visible, 1 → oculto).
  const inOut = (el, k, out, opts) => { show(el, k, opts); el.style.opacity = String(k * (1 - out)); };

  // --- open
  const open = {
    stats: qa("[data-open]"),
    cues: [at("c01", "doce unidades"), at("c01", "doscientas setenta"), at("c01", "reservar un tiempo")],
    result: words("open-result"), better: at("c02", "mejoro mas"), usual: at("c02", "atencion habitual"),
  };

  // --- unit
  const unit = {
    days: qa(".day", q("unit-days")), first: at("c03", "primeros dias"), crisis: at("c03", "momento de crisis"),
    newAt: at("c03", "todo es nuevo"), chips: qa("[data-new]"),
    chipCues: [at("c03", "las normas"), at("c03", "los horarios"), at("c03", "la medicacion")],
    line: words("unit-line"), pillars: at("c04", "uno de los pilares"), named: at("c04", "relacion terapeutica"),
  };

  // --- barriers: anchos de cada tramo del turno, en px (1590 px libres entre huecos).
  const bars = {
    segs: qa("[data-seg]"), widths: [520, 460, 370],
    cues: [at("c05", "tareas administrativas"), at("c05", "pocas enfermeras"), at("c05", "gestion del riesgo")],
    talk: at("c06", "sentarse a hablar"), gone: at("c06", "sin hueco"),
    caption: words("bar-caption"), first: at("c06", "lo primero"),
  };

  // --- gap
  const gap = {
    patients: at("c07", "doscientas treinta y cuatro"), nurses: at("c07", "cincuenta y ocho enfermeras"),
    same: at("c08", "misma direccion"), differ: at("c08", "no coincidian"),
    caption: words("gap-caption"), better: at("c08", "valoraban la relacion mejor"),
  };

  // --- question
  const question = { line: words("q-line"), opens: start("c09"), reserved: at("c09", "se reservara"), first: at("c09", "desde el primer dia") };

  // --- origin
  const origin = {
    name: words("or-name"), named: at("c10", "espacio terapeutico reservado"),
    links: qa("[data-link]"), arrows: qa("[data-arrow]"),
    cues: [at("c10", "lo crearon enfermeras"), at("c11", "ciento noventa y ocho"), at("c11", "experiencia propia")],
  };

  // --- etr
  const etr = {
    goals: qa("[data-goal]"), goalCues: [at("c12", "crear confianza"), at("c12", "objetivos y pasos")],
    three: at("c12", "tres encuentros"), knots: qa("[data-knot]"), meets: qa("[data-meet]"),
    meetCues: [at("c13", "encuentro orientador"), at("c14", "encuentros de seguimiento"), at("c15", "encuentro de despedida")],
    items: [qa("[data-m1]"), qa("[data-m2]"), qa("[data-m3]")],
    itemCues: [
      [at("c13", "conocerse"), at("c13", "que le preocupa"), at("c13", "pactar")],
      [at("c14", "saluda"), at("c14", "se ofrece"), at("c14", "se despide")],
      [at("c15", "repasar los avances"), at("c15", "resolver dudas"), at("c15", "lo que viene despues")],
    ],
  };

  // --- study
  const study = {
    units: at("c16", "doce unidades"), phases: qa("[data-phase]"),
    phaseCues: [at("c17", "el protocolo"), at("c17", "la foto de partida"), at("c17", "un ensayo")],
    arms: qa("[data-arm]"), armCues: [at("c18", "ciento veintiocho"), at("c18", "ciento cuarenta y tres")],
  };

  // --- measure
  const measure = {
    form: at("c19", "doce preguntas"), rows: qa("[data-me]"), rowCues: [at("c19", "las dos partes"), at("c19", "al ingreso")],
    dims: qa("[data-dim]"), dimCues: [at("c20", "el vinculo"), at("c20", "los objetivos"), at("c20", "las tareas")],
  };

  // --- doubts
  const doubts = {
    rows: qa("[data-qa]"), answers: qa("[data-ans]"),
    qCues: [at("c21", "sortear a cada paciente"), at("c22", "no partian igual"), at("c23", "sentirse observadas")],
    aCues: [at("c21", "unidades parecidas"), at("c22", "se ajusto"), at("c23", "anonimos")],
  };
  const DOUBT = { bg: [244, 169, 138, 0.1], line: [244, 169, 138, 0.5] };
  const SOLVED = { bg: [156, 196, 171, 0.12], line: [156, 196, 171, 0.55] };
  const settle = (el, k) => {
    el.style.background = rgba(mix(DOUBT.bg, SOLVED.bg, k));
    el.style.boxShadow = `inset 0 0 0 1.5px ${rgba(mix(DOUBT.line, SOLVED.line, k))}`;
  };

  // --- results: escala de 40 a 80 sobre 1140 px.
  const TRACK = 1140, pos = (v) => ((v - 40) / 40) * TRACK;
  const results = {
    rows: qa("[data-row]").map((row) => ({ row, line: row.querySelector("[data-line]"), a: row.querySelector("[data-a]"), b: row.querySelector("[data-b]") })),
    values: [[52.14, 57.71], [62.5, 70.81]],
    cues: [[at("c24", "cincuenta y dos"), at("c24", "cincuenta y ocho")], [at("c25", "sesenta y dos"), at("c25", "setenta y uno")]],
    badge: at("c25", "el factor que mas explicaba"),
  };
  results.rows.forEach(({ a, b }, i) => {
    a.style.left = `${pos(results.values[i][0])}px`;
    b.style.left = `${pos(results.values[i][1])}px`;
  });

  // --- dimensions
  const dims = {
    cards: qa("[data-d3]"), lit: [null, at("c26", "los objetivos"), at("c26", "las tareas")],
    line: words("dm-line"), shared: at("c26", "toma de decisiones"), how: at("c26", "que se quiere conseguir"),
  };

  // --- closer
  const closer = {
    near: at("c27", "se redujo"), againstAt: at("c28", "lo que se daba por hecho"),
    restraint: at("c28", "contenciones mecanicas"), line: words("cl-line"), rebuilt: at("c28", "se puede reconstruir"),
    better: at("c28", "con la intervencion"),
  };

  // --- practice
  const practice = { items: qa("[data-pr]"), cues: [at("c29", "reservar un espacio"), at("c30", "la mirada de la persona"), at("c30", "formar a las enfermeras")] };

  // --- author
  const author = { name: words("au-name"), named: at("c31", "khadija el abidi"), role: at("c31", "enfermera especialista"), award: at("c32", "mejor tesis doctoral") };

  // --- end
  const ask = "¿Qué es lo que más le preocupa?";
  const close = { line: words("end-line"), step: at("c33", "el primer paso"), asks: at("c33", "preguntar que"), done: end("c33") };

  // Dos puntos sobre la escala de 1420 px (gap y closer), con la distancia entre ellos.
  const SCALE = 1420;
  const dots = (dp, dn, sp, xp, xn, k) => {
    dp.style.left = `${xp * SCALE}px`;
    dn.style.left = `${xn * SCALE}px`;
    sp.style.left = `${xp * SCALE + 22}px`;
    sp.style.width = `${Math.max(0, (xn - xp) * SCALE - 44) * k}px`;
  };

  return (t) => {
    if (scene("open", t)) {
      const s0 = S.open.start, dim = p(t, open.better - 0.4, 0.8, E.inOut);
      show(q("open-tag"), p(t, s0 + 0.3, 0.8, E.expo), { y: 12 });
      open.stats.forEach((el, i) => {
        show(el, p(t, open.cues[i] - 0.2, 0.8, E.expo), { y: 30 });
        el.style.opacity = String(Number(el.style.opacity) * lerp(1, 0.45, dim));
      });
      wordIn(open.result, t, open.better - 0.25, 0.12);
      show(q("open-note"), p(t, open.usual - 0.2, 0.7, E.expo), { y: 10 });
    }

    if (scene("unit", t)) {
      const s0 = S.unit.start, out = p(t, start("c04") - 0.5, 0.5, E.inOut);
      q("unit-a").style.opacity = String(1 - out);
      show(q("unit-title"), p(t, s0 + 0.3, 0.9, E.expo));
      const line = q("unit-days").querySelector(".days-line");
      line.style.transform = `scaleX(${p(t, unit.first - 0.2, 1.2, E.inOut)})`;
      unit.days.forEach((el, i) => show(el, p(t, unit.first + i * 0.3, 0.6, E.expo), { y: 14 }));
      show(q("unit-crisis"), p(t, unit.crisis - 0.2, 0.8, E.expo), { y: 20 });
      show(q("unit-new"), p(t, unit.newAt - 0.2, 0.7, E.expo), { y: 14 });
      unit.chips.forEach((el, i) => show(el, p(t, unit.chipCues[i] - 0.15, 0.6, E.expo), { y: 18 }));
      wordIn(unit.line, t, unit.pillars - 0.2, 0.12);
      show(q("unit-tag"), p(t, unit.named - 0.15, 0.7, E.expo), { y: 12 });
    }

    if (scene("barriers", t)) {
      const s0 = S.barriers.start;
      show(q("bar-title"), p(t, s0 + 0.3, 0.9, E.expo));
      show(q("bar-label"), p(t, s0 + 0.7, 0.7, E.expo), { y: 10 });
      show(q("bar-shift"), p(t, s0 + 0.8, 0.8, E.expo), { y: 20 });
      const grown = bars.widths.map((w, i) => w * p(t, bars.cues[i] - 0.15, 0.9, E.inOut));
      // Al final, lo que quedaba para hablar se lo reparten los otros tramos.
      const left = 1590 - bars.widths.reduce((a, b) => a + b, 0), squeeze = p(t, bars.gone - 0.4, 1.1, E.inOut);
      bars.segs.forEach((el, i) => {
        el.style.width = `${grown[i] + left * squeeze * (bars.widths[i] / 1350)}px`;
        el.style.opacity = String(p(t, bars.cues[i] - 0.15, 0.4));
      });
      const talk = q("bar-talk");
      talk.style.opacity = String(p(t, s0 + 1, 0.6) * (1 - p(t, bars.gone + 0.5, 0.4)));
      show(q("bar-note"), p(t, bars.cues[2] + 0.6, 0.6, E.expo), { y: 8 });
      wordIn(bars.caption, t, bars.first - 0.2, 0.11);
    }

    if (scene("gap", t)) {
      const s0 = S.gap.start;
      show(q("gap-title"), p(t, s0 + 0.3, 0.9, E.expo));
      show(q("gap-patients"), p(t, gap.patients - 0.2, 0.8, E.expo), { y: 24 });
      show(q("gap-nurses"), p(t, gap.nurses - 0.2, 0.8, E.expo), { y: 24 });
      show(q("gap-scale"), p(t, start("c08") - 0.1, 0.7, E.expo), { y: 16 });
      const k = p(t, gap.same - 0.2, 0.9, E.inOut);
      ["gap-dot-p", "gap-dot-n"].forEach((name) => show(q(name), k, { y: 0, s: 0.6 }));
      dots(q("gap-dot-p"), q("gap-dot-n"), q("gap-span"), 0.5, 0.78, p(t, gap.differ, 0.8, E.inOut));
      show(q("gap-note"), p(t, gap.same + 0.4, 0.6, E.expo), { y: 8 });
      wordIn(gap.caption, t, gap.better - 0.2, 0.1);
    }

    if (scene("question", t)) {
      question.line.forEach((el, i) => show(el, p(t, (i < 4 ? question.opens + i * 0.14 : question.reserved - 0.15 + (i - 4) * 0.14) - 0.1, 0.75, E.expo), { y: 34, blur: 10 }));
      show(q("q-sub"), p(t, question.first - 0.2, 0.8, E.expo), { y: 14 });
    }

    if (scene("origin", t)) {
      const s0 = S.origin.start;
      show(q("or-tag"), p(t, s0 + 0.3, 0.8, E.expo), { y: 10 });
      wordIn(origin.name, t, origin.named - 0.2, 0.14);
      show(q("or-short"), p(t, origin.named + 1.4, 0.7, E.expo), { y: 8 });
      origin.links.forEach((el, i) => show(el, p(t, origin.cues[i] - 0.2, 0.8, E.expo), { y: 30 }));
      origin.arrows.forEach((el, i) => show(el, p(t, origin.cues[i + 1] - 0.35, 0.6, E.expo), { y: 0, x: -16 }));
    }

    if (scene("etr", t)) {
      const s0 = S.etr.start;
      show(q("etr-title"), p(t, s0 + 0.3, 0.9, E.expo));
      etr.goals.forEach((el, i) => show(el, p(t, etr.goalCues[i] - 0.2, 0.7, E.expo), { y: 14 }));
      show(q("etr-journey"), p(t, etr.three - 0.3, 0.7, E.expo), { y: 12 });
      q("etr-journey").querySelector(".journey-line").style.transform = `scaleX(${p(t, etr.three - 0.2, 1.4, E.inOut)})`;
      const knotAt = [etr.meetCues[0], etr.meetCues[1], etr.meetCues[1] + 0.25, etr.meetCues[1] + 0.5, etr.meetCues[2]];
      etr.knots.forEach((el, i) => show(el, p(t, knotAt[i] - 0.15, 0.5, E.expo), { y: 0, s: 0.4 }));
      etr.meets.forEach((el, i) => {
        show(el, p(t, etr.meetCues[i] - 0.2, 0.8, E.expo), { y: 30 });
        const on = p(t, etr.meetCues[i] - 0.2, 0.5, E.inOut) * (i < 2 ? 1 - p(t, etr.meetCues[i + 1] - 0.2, 0.5, E.inOut) : 1);
        el.style.boxShadow = `inset 0 0 0 ${lerp(1, 2, on)}px ${rgba(mix([230, 242, 234, 0.16], [156, 196, 171, 0.85], on))}`;
        etr.items[i].forEach((li, j) => show(li, p(t, etr.itemCues[i][j] - 0.15, 0.6, E.expo), { y: 10 }));
      });
    }

    if (scene("study", t)) {
      const s0 = S.study.start;
      show(q("st-title"), p(t, s0 + 0.3, 0.9, E.expo));
      show(q("st-units"), p(t, study.units - 0.2, 0.7, E.expo), { y: 10 });
      study.phases.forEach((el, i) => show(el, p(t, study.phaseCues[i] - 0.2, 0.7, E.expo), { y: 20 }));
      study.arms.forEach((el, i) => show(el, p(t, study.armCues[i] - 0.25, 0.8, E.expo), { y: 30 }));
      show(q("st-note"), p(t, start("c18") - 0.1, 0.7, E.expo), { y: 8 });
    }

    if (scene("measure", t)) {
      const s0 = S.measure.start;
      show(q("me-title"), p(t, s0 + 0.3, 0.9, E.expo));
      show(q("me-form"), p(t, measure.form - 0.3, 0.9, E.expo), { y: 40 });
      measure.rows.forEach((el, i) => show(el, p(t, measure.rowCues[i] - 0.2, 0.7, E.expo), { y: 14 }));
      show(q("me-dims-k"), p(t, start("c20") - 0.1, 0.6, E.expo), { y: 8 });
      measure.dims.forEach((el, i) => show(el, p(t, measure.dimCues[i] - 0.15, 0.7, E.expo), { y: 18 }));
    }

    if (scene("doubts", t)) {
      const s0 = S.doubts.start;
      show(q("db-title"), p(t, s0 + 0.3, 0.9, E.expo));
      doubts.rows.forEach((el, i) => {
        show(el, p(t, doubts.qCues[i] - 0.25, 0.8, E.expo), { y: 24 });
        settle(el, p(t, doubts.aCues[i] + 0.1, 0.6, E.inOut));
        show(doubts.answers[i], p(t, doubts.aCues[i] - 0.15, 0.7, E.expo), { y: 0, x: 24 });
      });
    }

    if (scene("results", t)) {
      const s0 = S.results.start;
      show(q("rs-title"), p(t, s0 + 0.3, 0.9, E.expo));
      show(q("rs-caption"), p(t, s0 + 0.6, 0.8, E.expo), { y: 10 });
      show(q("rs-chart"), p(t, s0 + 0.8, 0.8, E.expo), { y: 20 });
      results.rows.forEach(({ row, line, a, b }, i) => {
        const [va, vb] = results.values[i], [ca, cb] = results.cues[i];
        show(row, p(t, ca - 0.35, 0.6, E.expo), { y: 0 });
        show(a, p(t, ca - 0.15, 0.5, E.expo), { y: 0, s: 0.5 });
        const k = p(t, cb - 0.6, 0.9, E.inOut);
        line.style.left = `${pos(va)}px`;
        line.style.width = `${(pos(vb) - pos(va)) * k}px`;
        show(b, p(t, cb - 0.1, 0.5, E.expo), { y: 0, s: 0.5 });
      });
      show(q("rs-badge"), p(t, results.badge - 0.2, 0.8, E.expo), { y: 24 });
    }

    if (scene("dimensions", t)) {
      const s0 = S.dimensions.start;
      show(q("dm-tag"), p(t, s0 + 0.3, 0.8, E.expo), { y: 10 });
      dims.cards.forEach((el, i) => {
        show(el, p(t, s0 + 0.5 + i * 0.12, 0.7, E.expo), { y: 20 });
        const k = dims.lit[i] === null ? 0 : p(t, dims.lit[i] - 0.1, 0.6, E.inOut);
        el.style.color = rgba(mix([132, 169, 149, 1], [251, 253, 251, 1], k));
        el.style.background = rgba(mix([156, 196, 171, 0], [156, 196, 171, 0.16], k));
        el.style.boxShadow = `inset 0 0 0 1.5px ${rgba(mix([230, 242, 234, 0.16], [156, 196, 171, 1], k))}`;
      });
      wordIn(dims.line, t, dims.shared - 0.2, 0.12);
      show(q("dm-sub"), p(t, dims.how - 0.2, 0.8, E.expo), { y: 14 });
    }

    if (scene("closer", t)) {
      const s0 = S.closer.start, out = p(t, start("c28") - 0.5, 0.5, E.inOut);
      q("cl-a").style.opacity = String(1 - out);
      show(q("cl-title"), p(t, s0 + 0.3, 0.9, E.expo));
      const k = p(t, s0 + 0.6, 0.7, E.expo);
      ["cl-dot-p", "cl-dot-n"].forEach((name) => show(q(name), k, { y: 0, s: 0.6 }));
      const near = p(t, closer.near - 0.6, 1.4, E.inOut);
      dots(q("cl-dot-p"), q("cl-dot-n"), q("cl-span"), lerp(0.5, 0.62, near), lerp(0.78, 0.7, near), k);
      show(q("cl-note"), p(t, s0 + 1, 0.6, E.expo), { y: 8 });
      show(q("cl-tag"), p(t, closer.againstAt - 0.2, 0.8, E.expo), { y: 12 });
      show(q("cl-note2"), p(t, closer.restraint - 0.3, 0.8, E.expo), { y: 14 });
      // «La relación» llega cuando la voz habla de una mejor relación; «se puede reconstruir», al final.
      closer.line.forEach((el, i) => show(el, p(t, (i < 2 ? closer.better + i * 0.14 : closer.rebuilt - 0.1 + (i - 2) * 0.14) - 0.2, 0.75, E.expo), { y: 34, blur: 10 }));
      show(q("cl-note3"), p(t, closer.rebuilt + 0.8, 0.7, E.expo), { y: 8 });
    }

    if (scene("practice", t)) {
      const s0 = S.practice.start;
      show(q("pr-title"), p(t, s0 + 0.3, 0.9, E.expo));
      practice.items.forEach((el, i) => show(el, p(t, practice.cues[i] - 0.2, 0.8, E.expo), { y: 24 }));
    }

    if (scene("author", t)) {
      const s0 = S.author.start;
      show(q("au-photo"), p(t, s0 + 0.2, 1.1, E.expo), { y: 0, s: 1.04 });
      show(q("au-tag"), p(t, s0 + 0.7, 0.8, E.expo), { y: 10 });
      wordIn(author.name, t, author.named - 0.2, 0.14);
      show(q("au-role"), p(t, author.role - 0.2, 0.8, E.expo), { y: 12 });
      show(q("au-award"), p(t, author.award - 0.3, 0.9, E.expo), { y: 26 });
    }

    if (scene("end", t)) {
      wordIn(close.line, t, close.step - 0.2, 0.12);
      const typed = clamp((t - close.asks) / Math.max(0.8, close.done - close.asks));
      const count = Math.round(ask.length * typed);
      q("end-typed").textContent = ask.slice(0, count);
      q("end-rest").textContent = ask.slice(count);
      show(q("end-caret").parentElement.parentElement, p(t, close.asks - 0.6, 0.6, E.expo), { y: 16 });
      show(q("end-card"), p(t, close.done + 0.4, 1, E.expo), { y: 20 });
    }
  };
});
