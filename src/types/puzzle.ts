export type PlayerSlot = 'A' | 'B';

export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export type PuzzleSessionStatus =
  | 'waiting'
  | 'active'
  | 'completed'
  | 'abandoned';

export interface AnswerValidation {
  /** Acceptable answers after the same normalization as user input. */
  normalizedAnswers: string[];
}

export interface HintTier {
  tier: number;
  text: string;
}

export interface DailyPuzzle {
  id: string;
  dateAvailable: string;
  title: string;
  sharedPrompt: string;
  playerAClues: string[];
  playerBClues: string[];
  answerValidation: AnswerValidation;
  hintData: HintTier[];
  difficulty: PuzzleDifficulty;
  publishedAt: string;
}

export interface PuzzleSession {
  id: string;
  dailyPuzzleId: string;
  playerAId: string;
  playerBId: string;
  status: PuzzleSessionStatus;
  startedAt: string;
  completedAt: string | null;
  submittedAnswer: string | null;
  isCorrect: boolean | null;
}

export type PartnerPresence = 'online' | 'away' | 'disconnected';
