/** Aligns with architecture PuzzleMessage; client-side chat UI model. */

import type { PuzzleMessageType } from './index';

export type { PuzzleMessageType };

export interface ChatMessage {
  id: string;
  sessionId?: string;
  senderId: string;
  body: string;
  createdAt: string; // ISO
  type: PuzzleMessageType;
}
