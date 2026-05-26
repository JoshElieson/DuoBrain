import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BrainBuddiesProvider } from '@/state/brainBuddiesContext';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <BrainBuddiesProvider>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
            headerBackTitle: 'Back',
          }}
        />
      </BrainBuddiesProvider>
    </SafeAreaProvider>
  );
}
