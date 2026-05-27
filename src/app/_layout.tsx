import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useInviteDeepLink } from '@/hooks/useInviteDeepLink';
import { AppSessionProvider } from '@/state/appSessionContext';
import { BrainBuddiesProvider } from '@/state/brainBuddiesContext';
import { PuzzleRoomProvider } from '@/state/puzzleRoomContext';
import { colors } from '@/theme';

export default function RootLayout() {
  useInviteDeepLink();

  return (
    <SafeAreaProvider>
      <AppSessionProvider>
        <BrainBuddiesProvider>
          <PuzzleRoomProvider>
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.text,
                headerShadowVisible: false,
                contentStyle: { flex: 1, backgroundColor: colors.background },
                headerBackTitle: 'Back',
              }}
            >
              <Stack.Screen name="cover" options={{ headerShown: false }} />
              <Stack.Screen name="matchmaking" options={{ headerShown: false }} />
              <Stack.Screen name="join/[inviteId]" options={{ headerShown: false }} />
              <Stack.Screen name="puzzle-room" options={{ headerShown: false }} />
            </Stack>
          </PuzzleRoomProvider>
        </BrainBuddiesProvider>
      </AppSessionProvider>
    </SafeAreaProvider>
  );
}
