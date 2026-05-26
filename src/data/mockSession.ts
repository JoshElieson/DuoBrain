import type { PuzzleMessage, PuzzleSession } from "../types";
import { mockDailyPuzzle } from "./mockDailyPuzzle";
import { mockUsers } from "./mockUsers";

const [amelia, jordan] = mockUsers;

/** Active cooperative session for today's mock puzzle. */
export const mockPuzzleSession: PuzzleSession = {
  id: "session-mock-active-001",
  dailyPuzzleId: mockDailyPuzzle.id,
  playerAId: amelia.id,
  playerBId: jordan.id,
  status: "active",
  startedAt: "2026-05-25T18:05:12.000Z",
  completedAt: null,
  submittedAnswer: null,
  isCorrect: null,
};

export const mockPuzzleMessages: PuzzleMessage[] = [
  {
    id: "msg-system-join",
    sessionId: mockPuzzleSession.id,
    senderId: "system",
    body: "Jordan joined the room.",
    createdAt: "2026-05-25T18:05:18.000Z",
    type: "system",
  },
  {
    id: "msg-amelia-1",
    sessionId: mockPuzzleSession.id,
    senderId: amelia.id,
    body: "Hi! My card is all performance-y words — orchestra, melody, tempo, harmony, rehearsal.",
    createdAt: "2026-05-25T18:05:42.000Z",
    type: "user",
  },
  {
    id: "msg-jordan-1",
    sessionId: mockPuzzleSession.id,
    senderId: jordan.id,
    body: "Hey! Mine is super notation-focused: notation, clef, staff, rest, encore.",
    createdAt: "2026-05-25T18:06:01.000Z",
    type: "user",
  },
  {
    id: "msg-amelia-2",
    sessionId: mockPuzzleSession.id,
    senderId: amelia.id,
    body: "So both sides are about the same *thing*, just different angles. Want to try a five-letter word together before we lock in?",
    createdAt: "2026-05-25T18:06:28.000Z",
    type: "user",
  },
];
