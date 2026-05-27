/** Low-pressure cooperative prompts shown early in a session. */

export const ICEBREAKER_PROMPTS = [
  'What clues do you see?',
  'Want to start by listing everything we know?',
] as const;

export type IcebreakerPrompt = (typeof ICEBREAKER_PROMPTS)[number];
