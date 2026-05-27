import React from 'react';
import { Pressable, StyleSheet, Text, View, type View as RNView } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme/tokens';

export type PartnerRatingChoice = 'great' | 'okay' | 'problematic';

export interface PartnerRatingProps {
  partnerDisplayName: string;
  selected?: PartnerRatingChoice | null;
  onSelect: (choice: PartnerRatingChoice) => void;
  onReportOrBlock: () => void;
  reportButtonRef?: React.RefObject<RNView>;
}

const OPTIONS: { key: PartnerRatingChoice; label: string; hint: string }[] = [
  { key: 'great', label: 'Great partner', hint: 'Clear, respectful, fun to solve with' },
  { key: 'okay', label: 'Okay experience', hint: 'Neutral or forgettable' },
  { key: 'problematic', label: 'Problematic', hint: 'Uncomfortable or unhelpful' },
];

export function PartnerRating({
  partnerDisplayName,
  selected,
  onSelect,
  onReportOrBlock,
  reportButtonRef,
}: PartnerRatingProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>How was today’s duo?</Text>
      <Text style={styles.subtitle}>
        Rate your time with <Text style={styles.name}>{partnerDisplayName}</Text>.
      </Text>

      {OPTIONS.map((opt) => {
        const isSelected = selected === opt.key;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onSelect(opt.key)}
            style={[styles.option, isSelected && styles.optionSelected]}
          >
            <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
              {opt.label}
            </Text>
            <Text style={styles.optionHint}>{opt.hint}</Text>
          </Pressable>
        );
      })}

      <View style={styles.divider} />

      <Pressable
        ref={reportButtonRef as React.Ref<RNView>}
        onPress={onReportOrBlock}
        style={styles.reportRow}
      >
        <Text style={styles.reportText}>Report or block this partner</Text>
        <Text style={styles.reportChevron}>›</Text>
      </Pressable>
      <Text style={styles.reportFootnote}>
        Reporting and blocking feed safety signals used in partner protections.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  title: { fontSize: typography.title, fontWeight: '700', color: colors.text },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  name: { fontWeight: '600', color: colors.text },
  option: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  optionSelected: { borderColor: colors.accent, backgroundColor: colors.accentMuted },
  optionLabel: { fontSize: typography.body, fontWeight: '600', color: colors.text },
  optionLabelSelected: { color: colors.accent },
  optionHint: { marginTop: 4, fontSize: typography.caption, color: colors.textSecondary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  reportText: { fontSize: typography.body, fontWeight: '600', color: colors.danger, flex: 1 },
  reportChevron: { fontSize: 22, color: colors.danger, marginLeft: spacing.sm },
  reportFootnote: {
    marginTop: spacing.sm,
    fontSize: typography.caption,
    color: colors.textMuted,
    lineHeight: 16,
  },
});
