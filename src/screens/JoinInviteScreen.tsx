import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { mockDailyPuzzle } from '@/mocks/mockDailyPuzzle';
import { APP_ROUTES } from '@/navigation/routes';
import { inviteService } from '@/services/inviteService';
import { useAppSessionActions, useAppSessionState } from '@/state/appSessionContext';
import { usePuzzleRoom } from '@/state/puzzleRoomContext';
import { colors, spacing, typography } from '@/theme';
import { playerRoleForSession, resolveGuestUserId } from '@/utils/inviteJoin';

export function JoinInviteScreen() {
  const router = useRouter();
  const { inviteId } = useLocalSearchParams<{ inviteId: string }>();
  const { currentUser } = useAppSessionState();
  const { setActivePuzzleSession, setCurrentPlayerRole, setActiveDailyPuzzle, setPendingInviteId } =
    useAppSessionActions();
  const { enterRoomFromSession } = usePuzzleRoom();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const join = async () => {
      if (!inviteId || typeof inviteId !== 'string') {
        setError('Invalid invite link.');
        return;
      }

      try {
        const invite = await inviteService.getInvite(inviteId);
        if (!invite) {
          setError('This invite link is invalid or has expired.');
          return;
        }

        const guestId = resolveGuestUserId(invite.hostUserId, currentUser?.id);
        const result = await inviteService.joinInvite(inviteId, guestId);
        if (cancelled) {
          return;
        }

        setActiveDailyPuzzle(mockDailyPuzzle);
        setActivePuzzleSession(result.session);
        setCurrentPlayerRole(playerRoleForSession(guestId, result.session.playerAId));
        setPendingInviteId(null);

        await enterRoomFromSession(result.session, guestId);
        if (cancelled) {
          return;
        }

        router.replace(APP_ROUTES.puzzleRoom);
      } catch (joinError) {
        if (!cancelled) {
          setError(joinError instanceof Error ? joinError.message : 'Could not join invite.');
        }
      }
    };

    void join();

    return () => {
      cancelled = true;
    };
  }, [
    currentUser?.id,
    enterRoomFromSession,
    inviteId,
    router,
    setActiveDailyPuzzle,
    setActivePuzzleSession,
    setCurrentPlayerRole,
    setPendingInviteId,
  ]);

  return (
    <View style={styles.container}>
      {error ? (
        <>
          <Text style={styles.title}>Invite unavailable</Text>
          <Text style={styles.body}>{error}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace(APP_ROUTES.cover)}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>Back to cover</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.text} />
          <Text style={styles.body}>Joining your partner&apos;s puzzle…</Text>
        </>
      )}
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
    textAlign: 'center',
  },
  body: {
    color: colors.textSecondary,
    fontSize: typography.size.body,
    textAlign: 'center',
  },
  backButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  backButtonText: {
    color: colors.text,
    fontSize: typography.size.body,
    fontWeight: '600',
  },
});
