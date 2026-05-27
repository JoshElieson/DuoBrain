import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { mockDailyPuzzle } from '@/mocks/mockDailyPuzzle';
import { APP_ROUTES } from '@/navigation/routes';
import {
  matchmakingService,
  type QueueStatusEvent,
} from '@/services/matchmakingService';
import { puzzleRoomService } from '@/services/puzzleRoomService';
import { useAppSessionActions, useAppSessionState } from '@/state/appSessionContext';
import { usePuzzleRoom } from '@/state/puzzleRoomContext';
import { colors, spacing, typography } from '@/theme';
import type { PuzzleSession } from '@/types/puzzle';

export function MatchmakingScreen() {
  const router = useRouter();
  const { currentUser, matchmakingStatus } = useAppSessionState();
  const {
    setActivePuzzleSession,
    setCurrentPlayerRole,
    setMatchmakingStatus,
    setActiveDailyPuzzle,
    setPendingInviteId,
  } = useAppSessionActions();
  const { enterRoomFromMatchmaking } = usePuzzleRoom();
  const [statusMessage, setStatusMessage] = useState('Finding a random partner…');
  const queueEntryIdRef = useRef<string | null>(null);
  const navigatedRef = useRef(false);

  useEffect(() => {
    const userId = currentUser?.id ?? 'guest-anon';
    let unsubscribe: (() => void) | undefined;

    const handleMatched = async (session: PuzzleSession) => {
      if (navigatedRef.current) {
        return;
      }
      navigatedRef.current = true;
      setActiveDailyPuzzle(mockDailyPuzzle);
      setActivePuzzleSession(session);
      setCurrentPlayerRole('A');
      setMatchmakingStatus('matched');
      setPendingInviteId(null);
      puzzleRoomService.registerSession(session, userId);
      await enterRoomFromMatchmaking(session.id, userId);
      router.replace(APP_ROUTES.puzzleRoom);
    };

    const onQueueEvent = (event: QueueStatusEvent) => {
      if (event.status === 'searching') {
        setMatchmakingStatus('searching');
        setStatusMessage('Finding a random partner…');
        return;
      }
      if (event.status === 'timed_out') {
        setStatusMessage('Still searching… trying again.');
        void matchmakingService.joinQueue({
          userId,
          dailyPuzzleId: mockDailyPuzzle.id,
          language: currentUser?.language ?? 'en',
        }).then(({ queueEntryId }) => {
          queueEntryIdRef.current = queueEntryId;
          unsubscribe?.();
          unsubscribe = matchmakingService.subscribeToQueueStatus(queueEntryId, onQueueEvent);
        });
        return;
      }
      if (event.status === 'matched' && event.session) {
        void handleMatched(event.session);
        return;
      }
      if (event.status === 'cancelled') {
        setStatusMessage('Matchmaking cancelled.');
      }
    };

    const startQueue = async () => {
      setMatchmakingStatus('searching');
      setActivePuzzleSession(null);
      setCurrentPlayerRole(null);
      setActiveDailyPuzzle(mockDailyPuzzle);

      const { queueEntryId } = await matchmakingService.joinQueue({
        userId,
        dailyPuzzleId: mockDailyPuzzle.id,
        language: currentUser?.language ?? 'en',
      });
      queueEntryIdRef.current = queueEntryId;
      unsubscribe = matchmakingService.subscribeToQueueStatus(queueEntryId, onQueueEvent);
    };

    void startQueue();

    return () => {
      unsubscribe?.();
      const entryId = queueEntryIdRef.current;
      if (entryId) {
        void matchmakingService.leaveQueue(entryId);
      }
    };
  }, [
    currentUser?.id,
    currentUser?.language,
    enterRoomFromMatchmaking,
    router,
    setActiveDailyPuzzle,
    setActivePuzzleSession,
    setCurrentPlayerRole,
    setMatchmakingStatus,
    setPendingInviteId,
  ]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.text} />
      <Text style={styles.title}>Matchmaking</Text>
      <Text style={styles.body}>{statusMessage}</Text>
      <Text style={styles.meta}>Status: {matchmakingStatus ?? 'idle'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  title: {
    color: colors.text,
    fontSize: typography.size.title,
    fontWeight: '700',
  },
  body: {
    color: colors.textSecondary,
    fontSize: typography.size.body,
    textAlign: 'center',
  },
  meta: {
    color: colors.textSecondary,
    fontSize: typography.size.small,
  },
});
