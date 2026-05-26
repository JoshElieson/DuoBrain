import type { DailyPuzzle, PuzzleRole, PuzzleSession } from "../types";

export function getCluesForRole(puzzle: DailyPuzzle, role: PuzzleRole): string[] {
  return role === "playerA" ? puzzle.playerAClues : puzzle.playerBClues;
}

function normalizeAnswer(raw: string, caseInsensitive: boolean): string {
  const trimmed = raw.trim();
  return caseInsensitive ? trimmed.toLowerCase() : trimmed;
}

/**
 * Client-side check only — backend must re-validate before persisting results.
 */
export function validatePuzzleAnswer(puzzle: DailyPuzzle, answer: string): boolean {
  const { answerValidation } = puzzle;
  const candidate = normalizeAnswer(answer, answerValidation.caseInsensitive);
  return answerValidation.acceptedAnswers.some(
    (accepted) => normalizeAnswer(accepted, answerValidation.caseInsensitive) === candidate
  );
}

const puzzleDateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

/**
 * `date` is a `dateAvailable` key (YYYY-MM-DD) or any string parseable by `Date`.
 */
export function formatPuzzleDate(date: string): string {
  const [y, m, d] = date.split("-").map((part) => Number(part));
  if (y !== undefined && m !== undefined && d !== undefined && !Number.isNaN(y + m + d)) {
    const local = new Date(y, m - 1, d);
    return puzzleDateFormatter.format(local);
  }
  return puzzleDateFormatter.format(new Date(date));
}

export function getPartnerFromSession(
  session: PuzzleSession,
  currentUserId: string
): string | undefined {
  if (session.playerAId === currentUserId) return session.playerBId;
  if (session.playerBId === currentUserId) return session.playerAId;
  return undefined;
}
