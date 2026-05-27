import { mockUsers } from '@/data/mockUsers';
import { mockDailyPuzzle } from '@/mocks/mockDailyPuzzle';
import { mockPartnerPresence, mockSession } from '@/mocks/mockSession';
import type { ChatMessage } from '@/types/chat';
import type { HintTier, PuzzleSession } from '@/types/puzzle';
import { isPartnerTyping, setUserTyping, subscribeTyping } from '@/services/typingSignals';
import { validatePuzzleAnswer } from '@/utils/validatePuzzleAnswer';

const MOCK_PARTNER_TYPING = true;

export interface SessionDetails {
  currentUserId: string;
  partnerDisplayName: string;
  partnerPresence: 'online' | 'away' | 'disconnected';
  session: PuzzleSession;
  puzzleId: string;
  puzzleTitle: string;
  puzzleDateAvailable: string;
  sharedPrompt: string;
  messages: ChatMessage[];
  hintTierIndex: number;
  activeHint: HintTier | null;
}

export interface CompleteGameResult {
  session: PuzzleSession;
  messages: ChatMessage[];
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

interface RoomStore {
  currentUserId: string;
  session: PuzzleSession;
  messages: ChatMessage[];
  hintTierIndex: number;
  mockPartnerTypingTimers: ReturnType<typeof setTimeout>[];
}

function partnerIdFor(session: PuzzleSession, currentUserId: string): string | null {
  if (session.playerAId === currentUserId) return session.playerBId;
  if (session.playerBId === currentUserId) return session.playerAId;
  return null;
}

function clearMockPartnerTypingTimers(room: RoomStore): void {
  room.mockPartnerTypingTimers.forEach(clearTimeout);
  room.mockPartnerTypingTimers = [];
}

function scheduleMockPartnerTyping(room: RoomStore, sessionId: string): void {
  if (!MOCK_PARTNER_TYPING) return;
  const partnerId = partnerIdFor(room.session, room.currentUserId);
  if (!partnerId) return;

  clearMockPartnerTypingTimers(room);

  const startTimer = setTimeout(() => {
    setUserTyping(sessionId, partnerId, true);
    const stopTimer = setTimeout(() => {
      setUserTyping(sessionId, partnerId, false);
    }, 2200);
    room.mockPartnerTypingTimers.push(stopTimer);
  }, 700);
  room.mockPartnerTypingTimers.push(startTimer);
}

function partnerDisplayNameFor(session: PuzzleSession, currentUserId: string): string {
  const partnerId =
    session.playerAId === currentUserId ? session.playerBId : session.playerAId;
  const partner = mockUsers.find((user) => user.id === partnerId);
  return partner?.displayName ?? 'Partner';
}

function createInitialMessages(sessionId: string, session: PuzzleSession): ChatMessage[] {
  const messages: ChatMessage[] = [
    {
      id: `sys-${sessionId}-join`,
      sessionId,
      senderId: 'system',
      body: session.playerBId
        ? 'Partner joined. Start by sharing your private clues.'
        : 'Waiting for your partner. Share your invite link to begin.',
      createdAt: new Date().toISOString(),
      type: 'system',
    },
  ];

  if (session.playerBId) {
    messages.push({
      id: `partner-${sessionId}-hello`,
      sessionId,
      senderId: session.playerBId,
      body: 'Ready when you are — what do you see on your card?',
      createdAt: new Date().toISOString(),
      type: 'user',
    });
  }

  return messages;
}

const defaultRoom: RoomStore = {
  currentUserId: mockSession.playerAId,
  session: { ...mockSession, startedAt: new Date().toISOString() },
  messages: createInitialMessages(mockSession.id, mockSession),
  hintTierIndex: -1,
  mockPartnerTypingTimers: [],
};

const rooms = new Map<string, RoomStore>([[mockSession.id, defaultRoom]]);
let activeSessionId = mockSession.id;

function getRoom(sessionId: string): RoomStore {
  const room = rooms.get(sessionId);
  if (!room) {
    throw new Error('Session not found');
  }
  return room;
}

export const puzzleRoomService = {
  registerSession(session: PuzzleSession, currentUserId: string): void {
    const existing = rooms.get(session.id);
    if (existing) {
      const partnerJoined = session.playerBId && !existing.session.playerBId;
      existing.session = { ...session };
      existing.currentUserId = currentUserId;
      if (partnerJoined) {
        existing.messages = createInitialMessages(session.id, session);
      }
      activeSessionId = session.id;
      return;
    }

    rooms.set(session.id, {
      currentUserId,
      session: {
        ...session,
        startedAt: session.startedAt || new Date().toISOString(),
      },
      messages: createInitialMessages(session.id, session),
      hintTierIndex: -1,
      mockPartnerTypingTimers: [],
    });
    activeSessionId = session.id;
  },

  setActiveSession(sessionId: string, currentUserId: string): void {
    const room = getRoom(sessionId);
    room.currentUserId = currentUserId;
    activeSessionId = sessionId;
  },

  getActiveSessionId(): string {
    return activeSessionId;
  },

  async getSessionDetails(sessionId: string): Promise<SessionDetails> {
    const room = getRoom(sessionId);
    return {
      currentUserId: room.currentUserId,
      partnerDisplayName: partnerDisplayNameFor(room.session, room.currentUserId),
      partnerPresence: mockPartnerPresence,
      session: { ...room.session },
      puzzleId: mockDailyPuzzle.id,
      puzzleTitle: mockDailyPuzzle.title,
      puzzleDateAvailable: mockDailyPuzzle.dateAvailable,
      sharedPrompt: mockDailyPuzzle.sharedPrompt,
      messages: [...room.messages],
      hintTierIndex: room.hintTierIndex,
      activeHint:
        room.hintTierIndex >= 0 ? mockDailyPuzzle.hintData[room.hintTierIndex] : null,
    };
  },

  async getMyPrivateClues({ sessionId, requesterId }: PrivateCluesRequest): Promise<string[]> {
    const room = getRoom(sessionId);
    if (requesterId === room.session.playerAId) {
      return [...mockDailyPuzzle.playerAClues];
    }
    if (requesterId === room.session.playerBId) {
      return [...mockDailyPuzzle.playerBClues];
    }
    throw new Error('Requester is not a member of this session');
  },

  signalTyping({
    sessionId,
    userId,
    isTyping,
  }: {
    sessionId: string;
    userId: string;
    isTyping: boolean;
  }): void {
    const room = getRoom(sessionId);
    setUserTyping(sessionId, userId, isTyping);
    if (userId === room.currentUserId && isTyping) {
      scheduleMockPartnerTyping(room, sessionId);
    }
    if (userId === room.currentUserId && !isTyping) {
      clearMockPartnerTypingTimers(room);
    }
  },

  getPartnerTyping(sessionId: string, currentUserId: string): boolean {
    const room = getRoom(sessionId);
    const partnerId = partnerIdFor(room.session, currentUserId);
    return isPartnerTyping(sessionId, currentUserId, partnerId);
  },

  subscribeTyping,

  async sendMessage({ sessionId, senderId, body }: SendMessageRequest): Promise<ChatMessage> {
    const room = getRoom(sessionId);
    setUserTyping(sessionId, senderId, false);
    const partnerId = partnerIdFor(room.session, senderId);
    if (partnerId) {
      setUserTyping(sessionId, partnerId, false);
    }
    clearMockPartnerTypingTimers(room);
    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      sessionId,
      senderId,
      body,
      createdAt: new Date().toISOString(),
      type: 'user',
    };
    room.messages = [...room.messages, message];
    return message;
  },

  async completeGame({ sessionId }: { sessionId: string }): Promise<CompleteGameResult> {
    const room = getRoom(sessionId);
    if (room.session.status === 'completed') {
      return { session: { ...room.session }, messages: [...room.messages] };
    }

    const completedAt = new Date().toISOString();
    room.session = {
      ...room.session,
      status: 'completed',
      completedAt,
      isCorrect: true,
      submittedAnswer: 'complete-game',
    };

    const systemMessage: ChatMessage = {
      id: `sys-${sessionId}-complete`,
      sessionId,
      senderId: 'system',
      body: "You cleared today's challenge!",
      createdAt: completedAt,
      type: 'system',
    };
    room.messages = [...room.messages, systemMessage];

    return { session: { ...room.session }, messages: [...room.messages] };
  },

  async submitAnswer({ sessionId, answer }: SubmitAnswerRequest): Promise<SubmitAnswerResult> {
    const room = getRoom(sessionId);
    const isCorrect = validatePuzzleAnswer(mockDailyPuzzle, answer);
    room.session = {
      ...room.session,
      submittedAnswer: answer,
      isCorrect,
      status: isCorrect ? 'completed' : 'active',
      completedAt: isCorrect ? new Date().toISOString() : null,
    };
    return { session: { ...room.session }, answer, isCorrect };
  },

  async consumeHint({ sessionId }: ConsumeHintRequest): Promise<{ hintTierIndex: number; hint: HintTier | null }> {
    const room = getRoom(sessionId);
    const nextIndex =
      room.hintTierIndex + 1 >= mockDailyPuzzle.hintData.length
        ? room.hintTierIndex
        : room.hintTierIndex + 1;
    room.hintTierIndex = nextIndex;
    return {
      hintTierIndex: room.hintTierIndex,
      hint: room.hintTierIndex >= 0 ? mockDailyPuzzle.hintData[room.hintTierIndex] : null,
    };
  },

  getDefaultSessionId(): string {
    return activeSessionId;
  },
};
