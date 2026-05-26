import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppSessionProvider } from '@/state/appSessionContext';
import { BrainBuddiesProvider } from '@/state/brainBuddiesContext';
import { PuzzleRoomProvider } from '@/state/puzzleRoomContext';
import { colors } from '../src/theme';

export default function RootLayout() {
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
                contentStyle: { backgroundColor: colors.background },
                headerBackTitle: 'Back',
              }}
            />
          </PuzzleRoomProvider>
        </BrainBuddiesProvider>
      </AppSessionProvider>
    </SafeAreaProvider>
  );
}
