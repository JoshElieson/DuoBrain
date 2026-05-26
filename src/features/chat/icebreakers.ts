/** Low-pressure cooperative prompts shown early in a session. */

export const ICEBREAKER_PROMPTS = [
  'What clues do you see?',
  'Want to start by listing everything we know?',
  "I'll share my clues first.",
] as const;

export type IcebreakerPrompt = (typeof ICEBREAKER_PROMPTS)[number];
