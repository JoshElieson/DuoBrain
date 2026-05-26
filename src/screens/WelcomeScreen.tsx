import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { PlayOptionCard } from '../components/PlayOptionCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { mockDailyPuzzle } from '../data/mockDailyPuzzle';
import { mockPlayOptions } from '../data/mockPlayOptions';
import { colors, radius, spacing, typography } from '../theme/tokens';
import type { PlayMode } from '../types/dailyDuo';

const estimatedTime = '8–12 min';
const dailyStreak = 4;

function difficultyLabel(level: string): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

export function WelcomeScreen() {
  const router = useRouter();
  const [selectedMode, setSelectedMode] = useState<PlayMode>('random');

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>Daily Duo · {todayLabel}</Text>
        <Text style={styles.screenTitle}>Your daily puzzle ritual</Text>

        <View style={styles.puzzleCard}>
          <Text style={styles.puzzleTitle}>{mockDailyPuzzle.title}</Text>
          <Text style={styles.puzzleDescription}>
            A quick co-op puzzle with asymmetric clues. Talk it out and solve together.
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaChip}>⏱ {estimatedTime}</Text>
            <Text style={styles.metaChip}>⚡ {difficultyLabel(mockDailyPuzzle.difficulty)}</Text>
            <Text style={styles.metaChip}>🔥 Streak {dailyStreak}</Text>
          </View>

          <PrimaryButton
            label="Play Today’s Duo"
            onPress={() =>
              router.push({ pathname: '/matchmaking', params: { mode: selectedMode } })
            }
          />
        </View>

        <View style={styles.optionsSection}>
          <Text style={styles.optionsTitle}>Choose how to play</Text>
          <Text style={styles.optionsSubtitle}>
            Keep it social and simple — one puzzle, one partner, one calm session.
          </Text>

          <View style={styles.optionsList}>
            {mockPlayOptions.map((option) => (
              <PlayOptionCard
                key={option.mode}
                option={option}
                selected={selectedMode === option.mode}
                onPress={setSelectedMode}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
  kicker: {
    color: colors.textSecondary,
    fontSize: typography.small,
    fontWeight: '600',
  },
  screenTitle: {
    color: colors.text,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
  },
  puzzleCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  puzzleTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  puzzleDescription: {
    color: colors.textSecondary,
    fontSize: typography.body,
    lineHeight: 24,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  metaChip: {
    borderRadius: radius.full,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.small,
    fontWeight: '600',
  },
  optionsSection: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  optionsTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  optionsSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.small,
  },
  optionsList: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
});
