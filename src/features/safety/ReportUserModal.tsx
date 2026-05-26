import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { SafetyReportReason } from '../../types';

export type ReportReason = SafetyReportReason;

const REASON_LABELS: Record<ReportReason, string> = {
  harassment: 'Harassment or hostility',
  hate_or_slurs: 'Hate speech or slurs',
  inappropriate_content: 'Inappropriate content',
  spam_or_scams: 'Spam or scams',
  spam_scam: 'Spam or scam',
  personal_info_pressure: 'Pressured me for contact info',
  other: 'Other',
};

export interface ReportUserModalProps {
  visible: boolean;
  partnerDisplayName: string;
  onClose: () => void;
  onSubmitReport: (payload: { reason: ReportReason; details: string }) => void;
}

export function ReportUserModal({
  visible,
  partnerDisplayName,
  onClose,
  onSubmitReport,
}: ReportUserModalProps) {
  const [reason, setReason] = useState<ReportReason>('harassment');
  const [details, setDetails] = useState('');

  const submit = () => {
    onSubmitReport({ reason, details: details.trim() });
    setDetails('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          <Text style={styles.title}>Report partner</Text>
          <Text style={styles.subtitle}>
            You are reporting <Text style={styles.name}>{partnerDisplayName}</Text>. Reports are saved
            for moderation follow-up.
          </Text>

          <Text style={styles.sectionLabel}>What happened?</Text>
          <ScrollView style={styles.reasonList} keyboardShouldPersistTaps="handled">
            {(Object.keys(REASON_LABELS) as ReportReason[]).map((r) => {
              const selected = r === reason;
              return (
                <Pressable
                  key={r}
                  onPress={() => setReason(r)}
                  style={[styles.reasonRow, selected && styles.reasonRowSelected]}
                >
                  <View style={[styles.radio, selected && styles.radioSelected]} />
                  <Text style={styles.reasonText}>{REASON_LABELS[r]}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.sectionLabel}>Optional details</Text>
          <TextInput
            value={details}
            onChangeText={setDetails}
            placeholder="Add context to help moderation review"
            placeholderTextColor={colors.textMuted}
            style={styles.detailsInput}
            multiline
            maxLength={500}
          />

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.secondaryBtn}>
              <Text style={styles.secondaryLabel}>Cancel</Text>
            </Pressable>
            <Pressable onPress={submit} style={styles.primaryBtn}>
              <Text style={styles.primaryLabel}>Submit report</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(31, 27, 22, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    maxHeight: '88%',
  },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  name: { fontWeight: '600', color: colors.text },
  sectionLabel: {
    marginTop: spacing.lg,
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  reasonList: { marginTop: spacing.sm, maxHeight: 220 },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  reasonRowSelected: { borderColor: colors.accent, backgroundColor: colors.accentMuted },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.md,
  },
  radioSelected: { borderColor: colors.accent, backgroundColor: colors.accent },
  reasonText: { flex: 1, fontSize: typography.body, color: colors.text },
  detailsInput: {
    marginTop: spacing.sm,
    minHeight: 88,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: typography.body,
    color: colors.text,
    backgroundColor: colors.background,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  secondaryBtn: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: radius.md },
  secondaryLabel: { fontSize: typography.body, fontWeight: '600', color: colors.textSecondary },
  primaryBtn: {
    backgroundColor: colors.danger,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  primaryLabel: { fontSize: typography.body, fontWeight: '600', color: '#fff' },
});
