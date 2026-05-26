import type { DailyPuzzle } from "../types";

/**
 * Sample Daily Duo — asymmetric lists; partners must describe and converge on one word.
 */
export const mockDailyPuzzle: DailyPuzzle = {
  id: "puzzle-2026-05-25-daily-duo",
  dateAvailable: "2026-05-25",
  title: "Crossed Wires",
  sharedPrompt:
    "You each see a private list of five words. Together, find the **one common English word (5 letters)** that meaningfully connects every item on **both** lists. Talk it out in chat — neither list is enough on its own.",
  playerAClues: [
    "ORCHESTRA",
    "MELODY",
    "TEMPO",
    "HARMONY",
    "REHEARSAL",
  ],
  playerBClues: [
    "NOTATION",
    "CLEF",
    "STAFF",
    "REST",
    "ENCORE",
  ],
  answerValidation: {
    caseInsensitive: true,
    acceptedAnswers: ["music"],
  },
  hintData: [
    {
      order: 1,
      text: "Think about what every word on both cards is *about*, not what they spell.",
    },
    {
      order: 2,
      text: "One partner sees performance vocabulary; the other sees how it is written down. What single word names that whole world?",
    },
    {
      order: 3,
      text: "You're looking for the single word that names the whole art form—what happens in a rehearsal *and* what those five-line grids are for.",
    },
  ],
  difficulty: "medium",
  publishedAt: "2026-05-25T06:00:00.000Z",
};
