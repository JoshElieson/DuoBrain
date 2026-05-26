import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme/tokens';

const BULLETS = [
  'Text chat only. DuoBrain does not use voice or video in this flow.',
  'Do not share personal contact info like phone numbers, email, or social handles.',
  'You can report or block a partner anytime during or after the session.',
  'Profiles are intentionally minimal to keep interactions low-pressure.',
] as const;

export interface SafetyExplainerProps {
  compact?: boolean;
}

export function SafetyExplainer({ compact }: SafetyExplainerProps) {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <Text style={styles.heading}>Play safely with your puzzle partner</Text>
      {BULLETS.map((line) => (
        <View key={line} style={styles.row}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.text}>{line}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  wrapCompact: { padding: spacing.md },
  heading: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.xs },
  bullet: {
    width: 18,
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  text: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
