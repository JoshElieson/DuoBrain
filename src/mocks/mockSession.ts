import type { PartnerPresence } from '@/types/puzzle';
import type { PuzzleSession } from '@/types/puzzle';

/** Core session row shape; presence is mocked separately for the room UI. */
export const mockSession: PuzzleSession = {
  id: 'mock-session-001',
  dailyPuzzleId: 'mock-puzzle-001',
  playerAId: 'user-mock-alice',
  playerBId: 'user-mock-bob',
  status: 'active',
  /** Caller should anchor `startedAt` to “now” on first room mount for a sensible timer. */
  startedAt: new Date().toISOString(),
  completedAt: null,
  submittedAnswer: null,
  isCorrect: null,
};

export const mockPartnerDisplayName = 'Partner';

/** Mock presence for the puzzle room header (no realtime yet). */
export const mockPartnerPresence: PartnerPresence = 'online';
