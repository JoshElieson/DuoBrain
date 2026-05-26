import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Card, PrimaryButton, Screen, SecondaryButton, SectionHeader } from '@/components';
import { APP_ROUTES } from '@/navigation/routes';
import { useAppSessionActions, useAppSessionSelectors, useAppSessionState } from '@/state/appSessionContext';
import { usePuzzleRoom } from '@/state/puzzleRoomContext';
import { colors, spacing, typography } from '@/theme';

export function MatchmakingScreen() {
  const router = useRouter();
  const { currentUser, matchmakingStatus } = useAppSessionState();
  const { isMatchFound } = useAppSessionSelectors();
  const { setActivePuzzleSession, setCurrentPlayerRole, setMatchmakingStatus, clearActiveSessionState } =
    useAppSessionActions();
  const { enterRoomFromMatchmaking, loading } = usePuzzleRoom();

  const joinQueue = () => {
    setActivePuzzleSession(null);
    setCurrentPlayerRole(null);
    setMatchmakingStatus('searching');
  };

  const simulateMatched = async () => {
    const roomSession = await enterRoomFromMatchmaking();
    if (!roomSession) return;
    setActivePuzzleSession(roomSession);
    setCurrentPlayerRole('A');
    setMatchmakingStatus('matched');
  };

  const openRoom = async () => {
    if (!isMatchFound) {
      await simulateMatched();
    }
    router.push(APP_ROUTES.puzzleRoom);
  };

  return (
    <Screen title="Finding today's partner" subtitle="Shared state drives queue and room handoff.">
      <Card>
        <SectionHeader title="Queue state" subtitle="Room hydrates through service + shared state." />
        <Text style={styles.bodyText}>Current user: {currentUser?.displayName ?? 'Guest'}</Text>
        <Text style={styles.bodyText}>Status: {loading ? 'matching...' : matchmakingStatus ?? 'idle'}</Text>
        <View style={styles.actions}>
          <PrimaryButton label="Join Queue" onPress={joinQueue} />
          <SecondaryButton label="Simulate Match Found" onPress={simulateMatched} />
          <SecondaryButton label="Open Puzzle Room" onPress={openRoom} />
        </View>
      </Card>

      <Card>
        <SectionHeader title="Utilities" subtitle="Keeps only cross-screen domain state in global context." />
        <View style={styles.actions}>
          <SecondaryButton label="Reset Session State" onPress={clearActiveSessionState} />
          <SecondaryButton label="Back to Home" onPress={() => router.push(APP_ROUTES.home)} />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bodyText: {
    color: colors.textSecondary,
    fontSize: typography.size.body,
    lineHeight: typography.lineHeight.body,
  },
  actions: {
    gap: spacing.sm,
  },
});
