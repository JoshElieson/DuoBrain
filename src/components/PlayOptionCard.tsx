import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { PlayOption, PlayMode } from '../types/dailyDuo';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface PlayOptionCardProps {
  option: PlayOption;
  selected: boolean;
  onPress: (mode: PlayMode) => void;
}

export function PlayOptionCard({ option, selected, onPress }: PlayOptionCardProps) {
  return (
    <Pressable
      onPress={() => onPress(option.mode)}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.dotWrap}>
        <View style={[styles.dot, selected && styles.dotSelected]} />
      </View>
      <View style={styles.copyWrap}>
        <Text style={styles.title}>{option.title}</Text>
        <Text style={styles.subtitle}>{option.subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  cardSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  cardPressed: {
    opacity: 0.9,
  },
  dotWrap: {
    paddingTop: 3,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.textMuted,
    backgroundColor: colors.surface,
  },
  dotSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  copyWrap: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: '600',
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.small,
    lineHeight: 18,
  },
});
