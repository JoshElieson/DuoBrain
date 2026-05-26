import type { DailyPuzzle } from '@/types/puzzle';

function normalizeAnswer(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Local-only check against published answers. Server must still validate for real play.
 */
export function validatePuzzleAnswer(
  puzzle: DailyPuzzle,
  rawAnswer: string
): boolean {
  const normalized = normalizeAnswer(rawAnswer);
  if (!normalized) return false;
  const accepted = puzzle.answerValidation.normalizedAnswers.map((a) =>
    normalizeAnswer(a)
  );
  return accepted.some((a) => a === normalized);
}
