import type { DailyPuzzle } from '@/types/puzzle';

/** Static mock featured Daily Duo for local UI development. */
export const mockDailyPuzzle: DailyPuzzle = {
  id: 'mock-puzzle-001',
  dateAvailable: '2026-05-25',
  title: 'Hidden Thread',
  sharedPrompt:
    'Together, find the single English word that connects everything your partner sees with everything you see. Describe your clues in chat—your cards stay private.',
  playerAClues: [
    'Your list: crimson, scarlet, ruby, cherry',
    'Footnote on your card: “All are shades of one thing.”',
  ],
  playerBClues: [
    'Your list: rose, brick, blood, wine',
    'Footnote on your card: “All are shades of one thing.”',
  ],
  answerValidation: {
    normalizedAnswers: ['red'],
  },
  hintData: [
    {
      tier: 1,
      text: 'Think about what every color name has in common as a category.',
    },
    {
      tier: 2,
      text: 'The answer is a primary color in paint mixing (one word).',
    },
    {
      tier: 3,
      text: 'The word is “red”.',
    },
  ],
  difficulty: 'easy',
  publishedAt: '2026-05-25T06:00:00.000Z',
};
