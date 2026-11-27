// The narration of this video. Each clip is one stretch of voice; clips that share a `scene`
// play over the same scene of index.html and must be consecutive.
//   id     how scenes.js refers to the clip: at("c01", "a phrase it says")
//   scene  the data-scene it plays over
//   gap    seconds of silence after it (about 1 between scenes, 0.6 inside one, more at a turn)
//   text   what is said, as it should read in the script
//   voice  who says it, a key of VOICES; leave it out for the narrator
//
// Vídeo de la tesis doctoral de Khadija El Abidi (página /tesis de la web). Narrado en tercera
// persona por una voz sintética: la voz no se hace pasar por Khadija. Las fuentes de cada dato
// están en ledger.md.

// La narradora: una voz de la biblioteca de ElevenLabs, no la voz de marca de Ontopix. La clave
// está en el .env de la raíz del repositorio: node --env-file=../../.env <herramienta>.mjs
export const VOICE = {
  voiceId: "rOA1C8EqIKgJj271Rm0n", // "Laura": cálida, grave, castellano peninsular, narración
  model: "eleven_v4",
  language: "es",
  settings: { stability: 0.5, similarity_boost: 0.8 },
};

export const OPTIONS = {
  leadIn: 0.8,
  tail: 5,
  music: { prompt: "Instrumental underscore for a calm documentary about mental health nursing research. Warm felt piano, soft strings and gentle pads, slow and hopeful, steady, no drums, no big drops. No vocals." },
};

// Lo que lee la voz cuando difiere de lo escrito. «Khadija» se respeta como se escribe hasta que
// sepamos cómo lo pronuncia ella (pendiente de confirmar).
const say = (text) => text;

export const CLIPS = [
  // --- 1. Gancho: el resultado, sin contar aún cómo.
  // cues: "doce unidades" · "doscientas setenta" · "reservar un tiempo"
  { id: "c01", scene: "open", gap: 0.6,
    text: "Doce unidades de salud mental de toda España. Más de doscientas setenta personas ingresadas. Y una idea sencilla: reservar un tiempo para hablar." },
  // cues: "mejoró más" · "cómo se demostró"
  { id: "c02", scene: "open", gap: 1.2,
    text: "Con ese tiempo, la relación entre enfermeras y pacientes mejoró más que con la atención habitual. Esta es la historia de cómo se demostró." },

  // --- 2. El problema: los primeros días de un ingreso.
  // cues: "primeros días" · "momento de crisis" · "las normas" · "los horarios" · "la medicación"
  { id: "c03", scene: "unit", gap: 0.6,
    text: "Imagina los primeros días de un ingreso en una unidad de agudos de salud mental. La persona llega en un momento de crisis. Todo es nuevo: las normas, los horarios, la medicación." },
  // cues: "uno de los pilares" · "relación terapéutica" · "lo que pase después"
  { id: "c04", scene: "unit", gap: 1,
    text: "En ese momento, la relación con la enfermera es uno de los pilares de la recuperación. Se llama relación terapéutica, y de ella depende buena parte de lo que pase después." },

  // --- 3. Lo que lo pone difícil: el tiempo.
  // cues: "tiempo" · "tareas administrativas" · "pocas enfermeras" · "gestión del riesgo"
  { id: "c05", scene: "barriers", gap: 0.6,
    text: "Pero esa relación necesita algo que escasea: tiempo. Las tareas administrativas crecen. Hay pocas enfermeras para muchas personas. Y la gestión del riesgo ocupa el centro del día." },
  // cues: "sentarse a hablar" · "sin hueco"
  { id: "c06", scene: "barriers", gap: 1.1,
    text: "El contacto directo, el de sentarse a hablar con calma, es lo primero que se queda sin hueco." },

  // --- 4. Las dos miradas (estudio transversal).
  // cues: "doscientas treinta y cuatro" · "cincuenta y ocho enfermeras" · "primeros días"
  { id: "c07", scene: "gap", gap: 0.6,
    text: "Hay algo más. Khadija El Abidi preguntó a doscientas treinta y cuatro personas ingresadas y a cincuenta y ocho enfermeras cómo veían su relación en los primeros días." },
  // cues: "misma dirección" · "no coincidían" · "valoraban la relación mejor"
  { id: "c08", scene: "gap", gap: 1.3,
    text: "Las respuestas iban en la misma dirección, pero no coincidían. Las enfermeras valoraban la relación mejor que las personas a las que atendían." },

  // --- 5. La pregunta.
  // cues: "sobre un rato" · "desde el primer día"
  { id: "c09", scene: "question", gap: 1.3,
    text: "¿Y si ese tiempo no dependiera de que sobre un rato? ¿Y si se reservara, desde el primer día?" },

  // --- 6. De dónde sale la intervención.
  // cues: "Espacio Terapéutico Reservado" · "en un despacho" · "enfermeras de unidades de agudos"
  { id: "c10", scene: "origin", gap: 0.6,
    text: "Así nace el Espacio Terapéutico Reservado. No se diseñó en un despacho: lo crearon enfermeras de unidades de agudos, investigando sobre su propia práctica." },
  // cues: "ciento noventa y ocho" · "dieciocho unidades" · "experiencia propia"
  // screen: Activament y Obertament, las entidades con las que se validó
  { id: "c11", scene: "origin", gap: 1.1,
    text: "Después se extendió a ciento noventa y ocho enfermeras de dieciocho unidades de Cataluña, y se validó con personas con experiencia propia en salud mental." },

  // --- 7. La intervención en tres encuentros.
  // cues: "enfermera referente" · "crear confianza" · "objetivos y pasos" · "tres encuentros"
  { id: "c12", scene: "etr", gap: 0.6,
    text: "La enfermera referente reserva un tiempo con la persona ingresada para crear confianza y acordar, juntas, objetivos y pasos. Se organiza en tres encuentros." },
  // cues: "encuentro orientador" · "setenta y dos horas" · "qué le preocupa" · "pactar"
  { id: "c13", scene: "etr", gap: 0.6,
    text: "El primero, el encuentro orientador, llega entre veinticuatro y setenta y dos horas después del ingreso. Sirve para conocerse, saber qué le preocupa más a la persona y pactar de qué hablarán." },
  // cues: "encuentros de seguimiento" · "saluda" · "se ofrece" · "se despide"
  { id: "c14", scene: "etr", gap: 0.6,
    text: "Luego vienen los encuentros de seguimiento, tantos como haga falta. La enfermera saluda al empezar el turno, se ofrece para hablar y se despide al acabar." },
  // cues: "encuentro de despedida" · "avances" · "lo que viene después"
  { id: "c15", scene: "etr", gap: 1.3,
    text: "Y antes del alta, el encuentro de despedida: repasar los avances, resolver dudas y preparar lo que viene después." },

  // --- 8. Cómo se estudió.
  // cues: "funciona" · "doce unidades" · "tres fases"
  { id: "c16", scene: "study", gap: 0.6,
    text: "La tesis de Khadija hace la pregunta decisiva: ¿funciona? Forma parte de un proyecto en doce unidades de agudos de toda España, en tres fases." },
  // cues: "el protocolo" · "la foto de partida" · "un ensayo" · "atención habitual"
  { id: "c17", scene: "study", gap: 0.6,
    text: "Primero, el protocolo del estudio. Después, la foto de partida que ya has visto. Y por último, un ensayo: unas unidades aplicaron el Espacio Terapéutico Reservado y otras siguieron con la atención habitual." },
  // cues: "doscientas setenta y una" · "ciento veintiocho" · "ciento cuarenta y tres"
  { id: "c18", scene: "study", gap: 1.1,
    text: "Participaron doscientas setenta y una personas ingresadas, cada una emparejada con su enfermera: ciento veintiocho parejas con la intervención y ciento cuarenta y tres con la atención habitual." },

  // --- 9. Cómo se mide una relación.
  // cues: "doce preguntas" · "las dos partes" · "al ingreso" · "antes del alta"
  // screen: Working Alliance Inventory-Short (WAI-S), de 12 a 84 puntos
  { id: "c19", scene: "measure", gap: 0.6,
    text: "¿Cómo se mide una relación? Con una escala de doce preguntas, respondida por las dos partes, al ingreso y antes del alta." },
  // cues: "el vínculo" · "los objetivos" · "las tareas"
  { id: "c20", scene: "measure", gap: 1.2,
    text: "Mide tres cosas: el vínculo, el acuerdo sobre los objetivos y el acuerdo sobre las tareas para llegar a ellos." },

  // --- 10. La tensión: las dudas que se haría cualquiera, y cómo las trata la tesis.
  // cues: "sortear a cada paciente" · "unidades parecidas" · "se sorteó"
  { id: "c21", scene: "doubts", gap: 0.6,
    text: "Un ensayo así tiene sus trampas. No se podía sortear a cada paciente, así que se emparejaron unidades parecidas y se sorteó cuál aplicaba la intervención." },
  // cues: "no partían igual" · "empezaban más arriba" · "se ajustó"
  { id: "c22", scene: "doubts", gap: 0.6,
    text: "¿Y si las unidades no partían igual? No partían igual: las de la intervención empezaban más arriba. Por eso el análisis se ajustó por la puntuación del ingreso." },
  // cues: "sentirse observadas" · "anónimos" · "personal ajeno"
  { id: "c23", scene: "doubts", gap: 1.3,
    text: "¿Y si las enfermeras respondían mejor por sentirse observadas? Los cuestionarios eran anónimos, y los recogía personal ajeno al equipo de cuidados." },

  // --- 11. Los resultados.
  // cues: "los dos grupos mejoraron" · "cincuenta y dos" · "cincuenta y ocho"
  { id: "c24", scene: "results", gap: 0.6,
    text: "¿Y el resultado? Los dos grupos mejoraron durante el ingreso. Con la atención habitual, la valoración de las personas ingresadas pasó de cincuenta y dos a casi cincuenta y ocho puntos." },
  // cues: "sesenta y dos y medio" · "setenta y uno" · "el factor que más explicaba" · "para las enfermeras"
  { id: "c25", scene: "results", gap: 1.2,
    text: "Con el Espacio Terapéutico Reservado, de sesenta y dos y medio a casi setenta y uno. Y en el análisis ajustado, la intervención fue el factor que más explicaba la mejora, tanto para las personas ingresadas como para las enfermeras." },

  // --- 12. Dónde mejoró más.
  // cues: "dónde mejoró más" · "objetivos" · "tareas" · "decisiones compartida"
  { id: "c26", scene: "dimensions", gap: 1.1,
    text: "¿Dónde mejoró más? En el acuerdo sobre los objetivos y sobre las tareas. Es decir, en la toma de decisiones compartida: qué se quiere conseguir, y cómo." },

  // --- 13. Dos hallazgos más.
  // cues: "las dos miradas se acercaron" · "se redujo"
  { id: "c27", scene: "closer", gap: 0.6,
    text: "Además, las dos miradas se acercaron: la distancia entre lo que veían las enfermeras y lo que vivían las personas ingresadas se redujo." },
  // cues: "lo que se daba por hecho" · "contenciones mecánicas" · "se puede reconstruir"
  { id: "c28", scene: "closer", gap: 1.3,
    text: "Y un hallazgo que va contra lo que se daba por hecho: con la intervención, las enfermeras percibieron una mejor relación incluso con personas que habían pasado por más contenciones mecánicas. La relación se puede reconstruir." },

  // --- 14. Qué cambia en la práctica.
  // cues: "tres cosas" · "desde el primer día" · "al principio del ingreso"
  { id: "c29", scene: "practice", gap: 0.6,
    text: "¿Qué cambia en la práctica? Tres cosas. Reservar un espacio para hablar desde el primer día, porque la relación se juega al principio del ingreso." },
  // cues: "la mirada de la persona atendida" · "formar a las enfermeras"
  { id: "c30", scene: "practice", gap: 1.2,
    text: "Contar con la mirada de la persona atendida al evaluar los cuidados, no solo con la de la enfermera. Y formar a las enfermeras en comunicación, escucha y empatía." },

  // --- 15. La autora y el premio.
  // cues: "Khadija El Abidi" · "Universitat de Barcelona" · "dos mil veinticuatro"
  { id: "c31", scene: "author", gap: 0.6,
    text: "Es la tesis doctoral de Khadija El Abidi, enfermera especialista en salud mental, defendida en la Universitat de Barcelona en noviembre de dos mil veinticuatro." },
  // cues: "dos mil veintiséis" · "mejor tesis doctoral" · "Colegio de Enfermeras"
  // screen: Càtedra Infermeria UB-COIB
  { id: "c32", scene: "author", gap: 1.3,
    text: "En dos mil veintiséis recibió el premio a la mejor tesis doctoral en Enfermería de la cátedra que comparten la Universitat de Barcelona y el Colegio de Enfermeras y Enfermeros de Barcelona." },

  // --- 16. Devolver la pregunta a quien mira: un primer paso pequeño.
  // cues: "unidad de salud mental" · "cabe en un turno" · "qué es lo que más le preocupa"
  // screen: dónde leer la tesis completa (repositorio de la UB)
  { id: "c33", scene: "end", gap: 0,
    text: "Si trabajas en una unidad de salud mental, el primer paso cabe en un turno: reservar un rato, y preguntar qué es lo que más le preocupa a la persona." },
].map((clip) => ({ ...clip, say: clip.say ?? say(clip.text) }));
