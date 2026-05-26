import type { PuzzleSession } from '@/types/puzzle';

export type MatchmakingFlowState = 'searching' | 'matched' | 'timed_out' | 'cancelled';

export const MATCHMAKING_WAIT_THRESHOLD_MS = 12_000;

const MOCK_MATCH_DELAY_MS = 2_000;

interface QueueRuntimeState {
  queueEntryId: string;
  userId: string;
  dailyPuzzleId: string;
  language: string;
  attempt: number;
  timeoutHandle: ReturnType<typeof setTimeout> | null;
  matchHandle: ReturnType<typeof setTimeout> | null;
  isClosed: boolean;
}

export interface JoinQueueInput {
  userId: string;
  dailyPuzzleId: string;
  language: string;
}

export interface QueueStatusEvent {
  queueEntryId: string;
  status: MatchmakingFlowState;
  session?: PuzzleSession;
  message?: string;
}

type QueueStatusListener = (event: QueueStatusEvent) => void;

const queueListeners = new Map<string, Set<QueueStatusListener>>();
const queueStates = new Map<string, QueueRuntimeState>();
const userAttempts = new Map<string, number>();

let queueCounter = 0;
let sessionCounter = 0;

function nextQueueEntryId() {
  queueCounter += 1;
  return `queue-${queueCounter.toString().padStart(4, '0')}`;
}

function nextSessionId() {
  sessionCounter += 1;
  return `session-${sessionCounter.toString().padStart(4, '0')}`;
}

function emitStatus(event: QueueStatusEvent) {
  const listeners = queueListeners.get(event.queueEntryId);
  if (!listeners || listeners.size === 0) {
    return;
  }
  listeners.forEach((listener) => listener(event));
}

function clearQueueTimers(state: QueueRuntimeState) {
  if (state.timeoutHandle) {
    clearTimeout(state.timeoutHandle);
    state.timeoutHandle = null;
  }
  if (state.matchHandle) {
    clearTimeout(state.matchHandle);
    state.matchHandle = null;
  }
}

function buildHumanSession(state: QueueRuntimeState): PuzzleSession {
  return {
    id: nextSessionId(),
    dailyPuzzleId: state.dailyPuzzleId,
    playerAId: state.userId,
    playerBId: 'user-mock-human-partner',
    status: 'active',
    startedAt: new Date().toISOString(),
    completedAt: null,
    submittedAnswer: null,
    isCorrect: null,
  };
}

function startMockFlow(state: QueueRuntimeState) {
  emitStatus({ queueEntryId: state.queueEntryId, status: 'searching' });

  if (state.attempt === 1) {
    state.timeoutHandle = setTimeout(() => {
      if (state.isClosed) {
        return;
      }
      emitStatus({
        queueEntryId: state.queueEntryId,
        status: 'timed_out',
        message: 'No partner matched yet.',
      });
    }, MATCHMAKING_WAIT_THRESHOLD_MS);
    return;
  }

  state.matchHandle = setTimeout(() => {
    if (state.isClosed) {
      return;
    }
    emitStatus({
      queueEntryId: state.queueEntryId,
      status: 'matched',
      session: buildHumanSession(state),
      message: 'Partner found.',
    });
  }, MOCK_MATCH_DELAY_MS);
}

export const matchmakingService = {
  async joinQueue(input: JoinQueueInput): Promise<{ queueEntryId: string }> {
    const attempt = (userAttempts.get(input.userId) ?? 0) + 1;
    userAttempts.set(input.userId, attempt);

    const queueEntryId = nextQueueEntryId();
    const state: QueueRuntimeState = {
      queueEntryId,
      userId: input.userId,
      dailyPuzzleId: input.dailyPuzzleId,
      language: input.language,
      attempt,
      timeoutHandle: null,
      matchHandle: null,
      isClosed: false,
    };

    queueStates.set(queueEntryId, state);
    startMockFlow(state);

    return { queueEntryId };
  },

  async leaveQueue(queueEntryId: string): Promise<void> {
    const state = queueStates.get(queueEntryId);
    if (!state) {
      return;
    }

    state.isClosed = true;
    clearQueueTimers(state);
    emitStatus({ queueEntryId, status: 'cancelled' });
    queueStates.delete(queueEntryId);
  },

  subscribeToQueueStatus(queueEntryId: string, callback: QueueStatusListener): () => void {
    const listeners = queueListeners.get(queueEntryId) ?? new Set<QueueStatusListener>();
    listeners.add(callback);
    queueListeners.set(queueEntryId, listeners);

    return () => {
      const currentListeners = queueListeners.get(queueEntryId);
      if (!currentListeners) {
        return;
      }

      currentListeners.delete(callback);
      if (currentListeners.size === 0) {
        queueListeners.delete(queueEntryId);
      }
    };
  },

  async createBotFallbackSession(input: JoinQueueInput): Promise<PuzzleSession> {
    return {
      id: nextSessionId(),
      dailyPuzzleId: input.dailyPuzzleId,
      playerAId: input.userId,
      playerBId: 'bot-duobrain-guide',
      status: 'active',
      startedAt: new Date().toISOString(),
      completedAt: null,
      submittedAnswer: null,
      isCorrect: null,
    };
  },
};
