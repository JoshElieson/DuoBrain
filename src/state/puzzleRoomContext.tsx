import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { ChatMessage } from '@/types/chat';
import type { HintTier, PuzzleSession } from '@/types/puzzle';
import { puzzleRoomService } from '@/services/puzzleRoomService';
import { isGameCompleteChatCommand } from '@/utils/gameCompleteTrigger';
import { getPartnerFromSession } from '@/utils/puzzleHelpers';

type SubmissionState = 'idle' | 'pending' | 'resolved';

interface SubmissionStatus {
  state: SubmissionState;
  isCorrect: boolean | null;
  message: string;
}

interface PuzzleRoomContextValue {
  loading: boolean;
  session: PuzzleSession | null;
  currentUserId: string | null;
  partnerDisplayName: string;
  partnerPresence: 'online' | 'away' | 'disconnected';
  puzzleTitle: string;
  puzzleDateAvailable: string;
  sharedPrompt: string;
  partnerId: string | null;
  isGameComplete: boolean;
  privateClues: string[];
  messages: ChatMessage[];
  partnerIsTyping: boolean;
  activeHint: HintTier | null;
  submission: SubmissionStatus;
  enterRoomFromMatchmaking: (
    sessionId?: string,
    userId?: string,
  ) => Promise<PuzzleSession | null>;
  enterRoomFromSession: (session: PuzzleSession, currentUserId: string) => Promise<PuzzleSession | null>;
  refreshRoom: (sessionId?: string, userId?: string) => Promise<PuzzleSession | null>;
  sendMessage: (body: string) => Promise<void>;
  notifyTyping: (isTyping: boolean) => void;
  consumeHint: () => Promise<void>;
  submitAnswer: (answer: string) => Promise<boolean>;
}

const PuzzleRoomContext = createContext<PuzzleRoomContextValue | undefined>(undefined);

export function PuzzleRoomProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<PuzzleSession | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [partnerDisplayName, setPartnerDisplayName] = useState('');
  const [partnerPresence, setPartnerPresence] = useState<'online' | 'away' | 'disconnected'>('away');
  const [puzzleTitle, setPuzzleTitle] = useState('');
  const [puzzleDateAvailable, setPuzzleDateAvailable] = useState('');
  const [sharedPrompt, setSharedPrompt] = useState('');
  const [privateClues, setPrivateClues] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerIsTyping, setPartnerIsTyping] = useState(false);
  const [activeHint, setActiveHint] = useState<HintTier | null>(null);
  const [submission, setSubmission] = useState<SubmissionStatus>({
    state: 'idle',
    isCorrect: null,
    message: '',
  });

  const hydrateRoom = useCallback(
    async (sessionId?: string, userId?: string): Promise<PuzzleSession> => {
      const resolvedSessionId = sessionId ?? puzzleRoomService.getActiveSessionId();
      const details = await puzzleRoomService.getSessionDetails(resolvedSessionId);
      const requesterId = userId ?? details.currentUserId;
      const clues = await puzzleRoomService.getMyPrivateClues({
        sessionId: resolvedSessionId,
        requesterId,
      });

    setSession(details.session);
    setCurrentUserId(requesterId);
    setPartnerDisplayName(details.partnerDisplayName);
    setPartnerPresence(details.partnerPresence);
    setPuzzleTitle(details.puzzleTitle);
    setPuzzleDateAvailable(details.puzzleDateAvailable);
    setSharedPrompt(details.sharedPrompt);
    setPrivateClues(clues);
    setMessages(details.messages);
    setActiveHint(details.activeHint);
    return details.session;
    },
    [],
  );

  const refreshRoom = useCallback(
    async (sessionId?: string, userId?: string): Promise<PuzzleSession | null> => {
      setLoading(true);
      try {
        return await hydrateRoom(sessionId, userId);
      } finally {
        setLoading(false);
      }
    },
    [hydrateRoom],
  );

  const enterRoomFromMatchmaking = useCallback(
    async (sessionId?: string, userId?: string) => {
      return refreshRoom(sessionId, userId);
    },
    [refreshRoom],
  );

  const enterRoomFromSession = useCallback(
    async (session: PuzzleSession, currentUserId: string) => {
      puzzleRoomService.registerSession(session, currentUserId);
      return refreshRoom(session.id, currentUserId);
    },
    [refreshRoom],
  );

  useEffect(() => {
    if (!session || !currentUserId) {
      setPartnerIsTyping(false);
      return;
    }

    const syncPartnerTyping = () => {
      setPartnerIsTyping(puzzleRoomService.getPartnerTyping(session.id, currentUserId));
    };

    syncPartnerTyping();
    return puzzleRoomService.subscribeTyping((sessionId) => {
      if (sessionId === session.id) {
        syncPartnerTyping();
      }
    });
  }, [session, currentUserId]);

  const notifyTyping = useCallback(
    (isTyping: boolean) => {
      if (!session || !currentUserId) return;
      puzzleRoomService.signalTyping({
        sessionId: session.id,
        userId: currentUserId,
        isTyping,
      });
    },
    [currentUserId, session],
  );

  const sendMessage = useCallback(
    async (body: string) => {
      if (!session || !currentUserId) return;
      notifyTyping(false);
      const next = await puzzleRoomService.sendMessage({
        sessionId: session.id,
        senderId: currentUserId,
        body,
      });
      setMessages((prev) => [...prev, next]);

      if (session.status !== 'completed' && isGameCompleteChatCommand(body)) {
        const result = await puzzleRoomService.completeGame({ sessionId: session.id });
        setSession(result.session);
        setMessages(result.messages);
      }
    },
    [currentUserId, notifyTyping, session],
  );

  const consumeHint = useCallback(async () => {
    if (!session) return;
    setSubmission({ state: 'idle', isCorrect: null, message: '' });
    const result = await puzzleRoomService.consumeHint({ sessionId: session.id });
    setActiveHint(result.hint);
  }, [session]);

  const submitAnswer = useCallback(
    async (answer: string) => {
      if (!session) return false;
      setSubmission({ state: 'pending', isCorrect: null, message: 'Submitting answer...' });
      const result = await puzzleRoomService.submitAnswer({ sessionId: session.id, answer });
      setSession(result.session);
      const nextMessage = result.isCorrect
        ? 'Correct! Routing to results...'
        : 'Not quite. Compare clues in chat and try again.';
      setSubmission({ state: 'resolved', isCorrect: result.isCorrect, message: nextMessage });
      return result.isCorrect;
    },
    [session],
  );

  const partnerId =
    session && currentUserId ? getPartnerFromSession(session, currentUserId) ?? null : null;
  const isGameComplete = session?.status === 'completed';

  const value = useMemo<PuzzleRoomContextValue>(
    () => ({
      loading,
      session,
      currentUserId,
      partnerDisplayName,
      partnerPresence,
      partnerId,
      puzzleTitle,
      puzzleDateAvailable,
      sharedPrompt,
      privateClues,
      messages,
      partnerIsTyping,
      activeHint,
      submission,
      isGameComplete,
      enterRoomFromMatchmaking,
      enterRoomFromSession,
      refreshRoom,
      sendMessage,
      notifyTyping,
      consumeHint,
      submitAnswer,
    }),
    [
      loading,
      session,
      currentUserId,
      partnerDisplayName,
      partnerPresence,
      partnerId,
      puzzleTitle,
      puzzleDateAvailable,
      sharedPrompt,
      privateClues,
      messages,
      partnerIsTyping,
      activeHint,
      submission,
      isGameComplete,
      enterRoomFromMatchmaking,
      enterRoomFromSession,
      refreshRoom,
      sendMessage,
      notifyTyping,
      consumeHint,
      submitAnswer,
    ],
  );

  return <PuzzleRoomContext.Provider value={value}>{children}</PuzzleRoomContext.Provider>;
}

export function usePuzzleRoom() {
  const context = useContext(PuzzleRoomContext);
  if (!context) {
    throw new Error('usePuzzleRoom must be used within PuzzleRoomProvider');
  }
  return context;
}
