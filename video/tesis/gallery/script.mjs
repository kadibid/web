// Narration of the pattern gallery: one scene per pattern of the stage kit. It exists to be
// looked at with draft timings (node timeline.mjs --draft), not to be voiced.
export const VOICE = {
  voiceId: "7se5VMRVa9Z6tRcD4OEu", // "Ontopix Web · Leads · voz EN"
  model: "eleven_v4",
  language: "en",
  settings: { stability: 0.5, similarity_boost: 0.8 },
};

export const OPTIONS = { leadIn: 0.7, tail: 4 };

export const CLIPS = [
  { id: "g01", scene: "number", gap: 1.1,
    text: "One in four tickets is solved without a person stepping in. And it did not take a big project." },
  { id: "g02", scene: "wall", gap: 1,
    text: "One team answers the phone, chat and email. Every day the same questions arrive. And whoever really needs a person, waits." },
  { id: "g03", scene: "dial", gap: 1.2,
    text: "And now the bar is higher. A person, whenever one is asked for. Waits under three minutes. And quality, measured every year." },
  { id: "g04", scene: "draft", gap: 1.1,
    text: "Then an agent arrived. At first it only drafted the answer. A person reviewed it, corrected it and sent it." },
  { id: "g05", scene: "ribbon", gap: 1.2,
    text: "The team measured and adjusted. And months later, it delegated the simple cases." },
  { id: "g06", scene: "doubts", gap: 1,
    text: "Here come the questions. What if it makes things up? What if it does something it should not? What if it gets it wrong? What if the customer wants a person?" },
  { id: "g07", scene: "source", gap: 1.3,
    text: "Making things up? It answers from approved knowledge. And it tells apart what the source says, what can be deduced and what is not known." },
  { id: "g08", scene: "track", gap: 1.3,
    text: "Getting it wrong? Every week the answers, the closures and the handoffs are reviewed. It only gains autonomy when the evidence supports it." },
  { id: "g09", scene: "stairs", gap: 1.2,
    text: "Step by step, the agent gains autonomy. First, it informs. Then, it looks up each order: that is where it is today. Next, it will act." },
  { id: "g10", scene: "stats", gap: 1.2,
    text: "The result? One in four tickets solved. More than a hundred requests a day. The agent takes the repetitive work, the team is free, and whoever asks for a person is served sooner." },
  { id: "g11", scene: "ways", gap: 1.2,
    text: "Two ways to help. Taking load off people. And measuring quality." },
  { id: "g12", scene: "end", gap: 0,
    text: "Now think of your team. Which question do you answer every day? Start there." },
];
