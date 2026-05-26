import { mockDailyPuzzle } from '@/mocks/mockDailyPuzzle';
import { mockPartnerDisplayName, mockPartnerPresence, mockSession } from '@/mocks/mockSession';
import type { ChatMessage } from '@/types/chat';
import type { HintTier, PuzzleSession } from '@/types/puzzle';
import { validatePuzzleAnswer } from '@/utils/validatePuzzleAnswer';

export interface SessionDetails {
  currentUserId: string;
  partnerDisplayName: string;
  partnerPresence: 'online' | 'away' | 'disconnected';
  session: PuzzleSession;
  puzzleId: string;
  puzzleTitle: string;
  sharedPrompt: string;
  messages: ChatMessage[];
  hintTierIndex: number;
  activeHint: HintTier | null;
}

export interface PrivateCluesRequest {
  sessionId: string;
  requesterId: string;
}

export interface SendMessageRequest {
  sessionId: string;
  senderId: string;
  body: string;
}

export interface SubmitAnswerRequest {
  sessionId: string;
  answer: string;
}

export interface ConsumeHintRequest {
  sessionId: string;
}

export interface SubmitAnswerResult {
  session: PuzzleSession;
  answer: string;
  isCorrect: boolean;
}

const initialMessages: ChatMessage[] = [
  {
    id: 'sys-1',
    sessionId: mockSession.id,
    senderId: 'system',
    body: 'Partner joined. Start by sharing your private clues.',
    createdAt: new Date(Date.now() - 75_000).toISOString(),
    type: 'system',
  },
  {
    id: 'partner-1',
    sessionId: mockSession.id,
    senderId: mockSession.playerBId,
    body: 'I can see weather-related clues. What do you have?',
    createdAt: new Date(Date.now() - 55_000).toISOString(),
    type: 'user',
  },
];

interface RoomStore {
  currentUserId: string;
  session: PuzzleSession;
  messages: ChatMessage[];
  hintTierIndex: number;
}

const roomStore: RoomStore = {
  currentUserId: mockSession.playerAId,
  session: { ...mockSession, startedAt: new Date().toISOString() },
  messages: [...initialMessages],
  hintTierIndex: -1,
};

function ensureSession(sessionId: string) {
  if (roomStore.session.id !== sessionId) {
    throw new Error('Session not found');
  }
}

export const puzzleRoomService = {
  async getSessionDetails(sessionId: string): Promise<SessionDetails> {
    ensureSession(sessionId);
    return {
      currentUserId: roomStore.currentUserId,
      partnerDisplayName: mockPartnerDisplayName,
      partnerPresence: mockPartnerPresence,
      session: { ...roomStore.session },
      puzzleId: mockDailyPuzzle.id,
      puzzleTitle: mockDailyPuzzle.title,
      sharedPrompt: mockDailyPuzzle.sharedPrompt,
      messages: [...roomStore.messages],
      hintTierIndex: roomStore.hintTierIndex,
      activeHint: roomStore.hintTierIndex >= 0 ? mockDailyPuzzle.hintData[roomStore.hintTierIndex] : null,
    };
  },

  async getMyPrivateClues({ sessionId, requesterId }: PrivateCluesRequest): Promise<string[]> {
    ensureSession(sessionId);
    if (requesterId === roomStore.session.playerAId) {
      return [...mockDailyPuzzle.playerAClues];
    }
    if (requesterId === roomStore.session.playerBId) {
      return [...mockDailyPuzzle.playerBClues];
    }
    throw new Error('Requester is not a member of this session');
  },

  async sendMessage({ sessionId, senderId, body }: SendMessageRequest): Promise<ChatMessage> {
    ensureSession(sessionId);
    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      sessionId,
      senderId,
      body,
      createdAt: new Date().toISOString(),
      type: 'user',
    };
    roomStore.messages = [...roomStore.messages, message];
    return message;
  },

  async submitAnswer({ sessionId, answer }: SubmitAnswerRequest): Promise<SubmitAnswerResult> {
    ensureSession(sessionId);
    const isCorrect = validatePuzzleAnswer(mockDailyPuzzle, answer);
    roomStore.session = {
      ...roomStore.session,
      submittedAnswer: answer,
      isCorrect,
      status: isCorrect ? 'completed' : 'active',
      completedAt: isCorrect ? new Date().toISOString() : null,
    };
    return { session: { ...roomStore.session }, answer, isCorrect };
  },

  async consumeHint({ sessionId }: ConsumeHintRequest): Promise<{ hintTierIndex: number; hint: HintTier | null }> {
    ensureSession(sessionId);
    const nextIndex =
      roomStore.hintTierIndex + 1 >= mockDailyPuzzle.hintData.length
        ? roomStore.hintTierIndex
        : roomStore.hintTierIndex + 1;
    roomStore.hintTierIndex = nextIndex;
    return {
      hintTierIndex: roomStore.hintTierIndex,
      hint: roomStore.hintTierIndex >= 0 ? mockDailyPuzzle.hintData[roomStore.hintTierIndex] : null,
    };
  },

  getDefaultSessionId(): string {
    return roomStore.session.id;
  },
};
