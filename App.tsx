import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';

import { BrainBuddiesProvider } from './src/state/brainBuddiesContext';
import { BrainBuddiesScreen } from './src/screens/BrainBuddiesScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ResultsScreen } from './src/screens/ResultsScreen';

type AppRoute = 'home' | 'results' | 'brainBuddies';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('results');

  return (
    <BrainBuddiesProvider>
      {route === 'home' ? (
        <HomeScreen onViewResults={() => setRoute('results')} onOpenBuddies={() => setRoute('brainBuddies')} />
      ) : null}
      {route === 'results' ? (
        <ResultsScreen onReturnHome={() => setRoute('home')} onOpenBuddies={() => setRoute('brainBuddies')} />
      ) : null}
      {route === 'brainBuddies' ? <BrainBuddiesScreen onReturnHome={() => setRoute('home')} /> : null}
      <StatusBar style="dark" />
    </BrainBuddiesProvider>
  );
}
