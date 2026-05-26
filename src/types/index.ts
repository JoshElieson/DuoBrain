/** Puzzle slot fixed at match time — drives which clue set the server returns. */
export type PuzzleRole = "playerA" | "playerB";

export type SessionStatus = "waiting" | "active" | "completed" | "abandoned";

export type MatchmakingStatus = "searching" | "matched" | "cancelled" | "expired";

export type PuzzleDifficulty = "easy" | "medium" | "hard";

export interface UserSettings {
  notificationsOptIn?: boolean;
  /** Reserved for future content toggles (themes, reduced motion, etc.). */
  contentPreferences?: Record<string, unknown>;
}

export interface User {
  id: string;
  displayName: string;
  /** BCP-47 or simple ISO codes, e.g. `en`, `es`. */
  language: string;
  createdAt: string;
  lastActiveAt: string;
  settings: UserSettings;
}

/**
 * How final text answers are checked. Server remains authoritative; this mirrors client UX checks.
 */
export interface AnswerValidation {
  caseInsensitive: boolean;
  /** Accepted strings after the same normalization applied in `validatePuzzleAnswer`. */
  acceptedAnswers: string[];
}

export interface HintLevel {
  order: number;
  text: string;
}

export type HintData = HintLevel[];

export interface DailyPuzzle {
  id: string;
  /** Calendar date key (YYYY-MM-DD) — one featured puzzle per day. */
  dateAvailable: string;
  title: string;
  sharedPrompt: string;
  playerAClues: string[];
  playerBClues: string[];
  answerValidation: AnswerValidation;
  hintData: HintData;
  difficulty: PuzzleDifficulty;
  publishedAt: string;
}

export interface PuzzleSession {
  id: string;
  dailyPuzzleId: string;
  playerAId: string;
  playerBId: string;
  status: SessionStatus;
  startedAt: string;
  completedAt: string | null;
  submittedAnswer: string | null;
  isCorrect: boolean | null;
}

export interface MatchmakingQueueEntry {
  id: string;
  userId: string;
  dailyPuzzleId: string;
  language: string;
  skillEstimate: number | null;
  status: MatchmakingStatus;
  joinedAt: string;
  matchedSessionId: string | null;
}

export type PuzzleMessageType = "user" | "system";

export interface PuzzleMessage {
  id: string;
  sessionId: string;
  /** User id, or sentinel values such as `system` / `bot` for non-user senders. */
  senderId: string;
  body: string;
  createdAt: string;
  type: PuzzleMessageType;
}

export interface BrainBuddyRelationship {
  id: string;
  userId: string;
  buddyUserId: string;
  createdAt: string;
  lastPlayedTogetherAt: string | null;
}

export interface PartnerRating {
  id: string;
  sessionId: string;
  raterId: string;
  rateeId: string;
  /** 1–5 stars or similar discrete scale. */
  score: number;
  createdAt: string;
}

export type SafetyReportReason =
  | "harassment"
  | "hate_or_slurs"
  | "spam_or_scams"
  | "spam_scam"
  | "inappropriate_content"
  | "personal_info_pressure"
  | "other";

export type SafetyReportStatus = "open" | "reviewed" | "action_taken";

export interface SafetyReport {
  id: string;
  reporterId: string;
  reportedUserId: string;
  sessionId: string | null;
  reason: SafetyReportReason;
  details: string | null;
  createdAt: string;
  status: SafetyReportStatus;
}
