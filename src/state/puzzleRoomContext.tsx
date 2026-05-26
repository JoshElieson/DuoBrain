import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import type { ChatMessage } from '@/types/chat';
import type { HintTier, PuzzleSession } from '@/types/puzzle';
import { puzzleRoomService } from '@/services/puzzleRoomService';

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
  sharedPrompt: string;
  privateClues: string[];
  messages: ChatMessage[];
  activeHint: HintTier | null;
  submission: SubmissionStatus;
  enterRoomFromMatchmaking: () => Promise<PuzzleSession | null>;
  refreshRoom: () => Promise<PuzzleSession | null>;
  sendMessage: (body: string) => Promise<void>;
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
  const [sharedPrompt, setSharedPrompt] = useState('');
  const [privateClues, setPrivateClues] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeHint, setActiveHint] = useState<HintTier | null>(null);
  const [submission, setSubmission] = useState<SubmissionStatus>({
    state: 'idle',
    isCorrect: null,
    message: '',
  });

  const hydrateRoom = useCallback(async (): Promise<PuzzleSession> => {
    const sessionId = puzzleRoomService.getDefaultSessionId();
    const details = await puzzleRoomService.getSessionDetails(sessionId);
    const clues = await puzzleRoomService.getMyPrivateClues({
      sessionId,
      requesterId: details.currentUserId,
    });

    setSession(details.session);
    setCurrentUserId(details.currentUserId);
    setPartnerDisplayName(details.partnerDisplayName);
    setPartnerPresence(details.partnerPresence);
    setPuzzleTitle(details.puzzleTitle);
    setSharedPrompt(details.sharedPrompt);
    setPrivateClues(clues);
    setMessages(details.messages);
    setActiveHint(details.activeHint);
    return details.session;
  }, []);

  const refreshRoom = useCallback(async (): Promise<PuzzleSession | null> => {
    setLoading(true);
    try {
      return await hydrateRoom();
    } finally {
      setLoading(false);
    }
  }, [hydrateRoom]);

  const enterRoomFromMatchmaking = useCallback(async () => {
    return refreshRoom();
  }, [refreshRoom]);

  const sendMessage = useCallback(
    async (body: string) => {
      if (!session || !currentUserId) return;
      const next = await puzzleRoomService.sendMessage({
        sessionId: session.id,
        senderId: currentUserId,
        body,
      });
      setMessages((prev) => [...prev, next]);
    },
    [currentUserId, session],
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

  const value = useMemo<PuzzleRoomContextValue>(
    () => ({
      loading,
      session,
      currentUserId,
      partnerDisplayName,
      partnerPresence,
      puzzleTitle,
      sharedPrompt,
      privateClues,
      messages,
      activeHint,
      submission,
      enterRoomFromMatchmaking,
      refreshRoom,
      sendMessage,
      consumeHint,
      submitAnswer,
    }),
    [
      loading,
      session,
      currentUserId,
      partnerDisplayName,
      partnerPresence,
      puzzleTitle,
      sharedPrompt,
      privateClues,
      messages,
      activeHint,
      submission,
      enterRoomFromMatchmaking,
      refreshRoom,
      sendMessage,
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
