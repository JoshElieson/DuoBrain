import React, { createContext, useContext, useMemo, useState } from 'react';

import { mockUsers } from '@/data/mockUsers';
import type { MatchmakingStatus, User } from '@/types';
import type { DailyPuzzle, PlayerSlot, PuzzleSession } from '@/types/puzzle';

interface AppSessionState {
  currentUser: User | null;
  activeDailyPuzzle: DailyPuzzle | null;
  activePuzzleSession: PuzzleSession | null;
  matchmakingStatus: MatchmakingStatus | null;
  currentPlayerRole: PlayerSlot | null;
  pendingInviteId: string | null;
}

interface AppSessionActions {
  setCurrentUser: (user: User | null) => void;
  setActiveDailyPuzzle: (puzzle: DailyPuzzle | null) => void;
  setActivePuzzleSession: (session: PuzzleSession | null) => void;
  setMatchmakingStatus: (status: MatchmakingStatus | null) => void;
  setCurrentPlayerRole: (role: PlayerSlot | null) => void;
  setPendingInviteId: (inviteId: string | null) => void;
  clearActiveSessionState: () => void;
}

interface AppSessionSelectors {
  isSignedIn: boolean;
  hasActivePuzzleSession: boolean;
  isMatchFound: boolean;
}

interface AppSessionContextValue extends AppSessionState {
  actions: AppSessionActions;
  selectors: AppSessionSelectors;
}

const defaultCurrentUser = mockUsers[0] ?? null;

const AppSessionContext = createContext<AppSessionContextValue | undefined>(undefined);

export function AppSessionProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(defaultCurrentUser);
  const [activeDailyPuzzle, setActiveDailyPuzzle] = useState<DailyPuzzle | null>(null);
  const [activePuzzleSession, setActivePuzzleSession] = useState<PuzzleSession | null>(null);
  const [matchmakingStatus, setMatchmakingStatus] = useState<MatchmakingStatus | null>(null);
  const [currentPlayerRole, setCurrentPlayerRole] = useState<PlayerSlot | null>(null);
  const [pendingInviteId, setPendingInviteId] = useState<string | null>(null);

  const clearActiveSessionState = () => {
    setActiveDailyPuzzle(null);
    setActivePuzzleSession(null);
    setMatchmakingStatus(null);
    setCurrentPlayerRole(null);
    setPendingInviteId(null);
  };

  const actions = useMemo<AppSessionActions>(
    () => ({
      setCurrentUser,
      setActiveDailyPuzzle,
      setActivePuzzleSession,
      setMatchmakingStatus,
      setCurrentPlayerRole,
      setPendingInviteId,
      clearActiveSessionState,
    }),
    [],
  );

  const selectors = useMemo<AppSessionSelectors>(
    () => ({
      isSignedIn: currentUser !== null,
      hasActivePuzzleSession: activePuzzleSession !== null,
      isMatchFound: matchmakingStatus === 'matched' && activePuzzleSession !== null,
    }),
    [activePuzzleSession, currentUser, matchmakingStatus],
  );

  const value = useMemo<AppSessionContextValue>(
    () => ({
      currentUser,
      activeDailyPuzzle,
      activePuzzleSession,
      matchmakingStatus,
      currentPlayerRole,
      pendingInviteId,
      actions,
      selectors,
    }),
    [
      currentUser,
      activeDailyPuzzle,
      activePuzzleSession,
      matchmakingStatus,
      currentPlayerRole,
      pendingInviteId,
      actions,
      selectors,
    ],
  );

  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}

function useAppSessionContext() {
  const context = useContext(AppSessionContext);
  if (!context) {
    throw new Error('useAppSessionContext must be used within AppSessionProvider');
  }
  return context;
}

export function useAppSessionState(): AppSessionState {
  const { actions: _actions, selectors: _selectors, ...state } = useAppSessionContext();
  return state;
}

export function useAppSessionActions(): AppSessionActions {
  return useAppSessionContext().actions;
}

export function useAppSessionSelectors(): AppSessionSelectors {
  return useAppSessionContext().selectors;
}
