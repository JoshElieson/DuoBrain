import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type View as RNView,
} from 'react-native';

import { colors, radii, shadows, spacing, typography } from '../../theme/tokens';
import type { SafetyReportReason } from '../../types';

export type ReportReason = SafetyReportReason;

const REPORT_REASONS: ReportReason[] = [
  'harassment',
  'hate_or_slurs',
  'inappropriate_content',
  'spam_or_scams',
  'other',
];

const REASON_LABELS: Record<ReportReason, string> = {
  harassment: 'Harassment or hostility',
  hate_or_slurs: 'Hate speech',
  inappropriate_content: 'Inappropriate content',
  spam_or_scams: 'Spam or scams',
  spam_scam: 'Spam or scam',
  personal_info_pressure: 'Pressured for contact info',
  other: 'Other',
};

const POPOVER_WIDTH = 272;
const ANCHOR_GAP = 6;
const SCREEN_EDGE = 8;
const MAX_REASONS = 3;

/** Maps multi-select UI to the single-reason safety report contract. */
export function toSafetyReportFields(
  reasons: ReportReason[],
  details: string,
): { reason: ReportReason; details: string } {
  const [primary, ...rest] = reasons;
  const trimmed = details.trim();
  if (rest.length === 0) {
    return { reason: primary, details: trimmed };
  }
  const extra = rest.map((r) => REASON_LABELS[r]).join(', ');
  const suffix = `Additional categories: ${extra}`;
  return { reason: primary, details: trimmed ? `${trimmed}\n\n${suffix}` : suffix };
}

export interface ReportUserModalProps {
  visible: boolean;
  partnerDisplayName: string;
  onClose: () => void;
  onSubmitReport: (payload: { reasons: ReportReason[]; details: string }) => void;
  /** When set, the menu is positioned just below this trigger (e.g. the Report button). */
  anchorRef?: React.RefObject<RNView>;
}

export function ReportUserModal({
  visible,
  partnerDisplayName,
  onClose,
  onSubmitReport,
  anchorRef,
}: ReportUserModalProps) {
  const { width: windowWidth } = useWindowDimensions();
  const [reasons, setReasons] = useState<ReportReason[]>([]);
  const [details, setDetails] = useState('');
  const [anchor, setAnchor] = useState<{ x: number; y: number; width: number; height: number } | null>(
    null,
  );

  useEffect(() => {
    if (!visible) {
      setAnchor(null);
      setReasons([]);
      setDetails('');
      return;
    }

    const node = anchorRef?.current;
    if (!node) {
      setAnchor(null);
      return;
    }

    const measure = () => {
      node.measureInWindow((x: number, y: number, width: number, height: number) => {
        setAnchor({ x, y, width, height });
      });
    };
    measure();
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [anchorRef, visible]);

  const hasAnchorTarget = Boolean(anchorRef);
  const positioned = !hasAnchorTarget || anchor !== null;

  const toggleReason = (r: ReportReason) => {
    setReasons((prev) => {
      if (prev.includes(r)) {
        return prev.filter((item) => item !== r);
      }
      if (prev.length >= MAX_REASONS) {
        return prev;
      }
      return [...prev, r];
    });
  };

  const atReasonLimit = reasons.length >= MAX_REASONS;
  const canSubmit = reasons.length > 0;

  const submit = () => {
    if (!canSubmit) return;
    onSubmitReport({ reasons, details: details.trim() });
    onClose();
  };

  const popoverLeft = anchor
    ? Math.max(
        SCREEN_EDGE,
        Math.min(anchor.x + anchor.width - POPOVER_WIDTH, windowWidth - POPOVER_WIDTH - SCREEN_EDGE),
      )
    : Math.max(SCREEN_EDGE, (windowWidth - POPOVER_WIDTH) / 2);

  const popoverTop = anchor ? anchor.y + anchor.height + ANCHOR_GAP : undefined;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss report menu" />
        {positioned ? (
        <View
          style={[
            styles.popover,
            anchor ? { position: 'absolute', top: popoverTop, left: popoverLeft } : styles.popoverCentered,
          ]}
          onStartShouldSetResponder={() => true}
        >
          <Text style={styles.title}>Report {partnerDisplayName}</Text>

          <View style={styles.options}>
            {REPORT_REASONS.map((r) => {
              const checked = reasons.includes(r);
              const disabled = !checked && atReasonLimit;
              return (
                <Pressable
                  key={r}
                  onPress={() => toggleReason(r)}
                  disabled={disabled}
                  style={[styles.optionRow, disabled && styles.optionRowDisabled]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked, disabled }}
                >
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>
                  <Text style={styles.optionLabel}>{REASON_LABELS[r]}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.detailsSection}>
            <Text style={styles.detailsLabel}>Additional info</Text>
            <TextInput
              value={details}
              onChangeText={setDetails}
              placeholder="Optional context for moderation"
              placeholderTextColor={colors.textMuted}
              style={styles.detailsInput}
              multiline
              maxLength={500}
            />
          </View>

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={submit}
              disabled={!canSubmit}
              style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
            >
              <Text style={styles.submitLabel}>Submit</Text>
            </Pressable>
          </View>
        </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(31, 27, 22, 0.2)',
  },
  popover: {
    width: POPOVER_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.md,
  },
  popoverCentered: {
    alignSelf: 'center',
    marginTop: '30%',
  },
  title: {
    fontSize: typography.size.subtitle,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  options: {
    gap: 2,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  optionRowDisabled: {
    opacity: 0.45,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  checkboxChecked: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  checkmark: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
    lineHeight: 12,
  },
  optionLabel: {
    flex: 1,
    fontSize: typography.body,
    color: colors.text,
    lineHeight: 18,
  },
  detailsSection: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.xs,
  },
  detailsLabel: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  detailsInput: {
    minHeight: 56,
    maxHeight: 88,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    fontSize: typography.small,
    color: colors.text,
    backgroundColor: colors.background,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  cancelBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  cancelLabel: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  submitBtn: {
    backgroundColor: colors.danger,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
  },
  submitBtnDisabled: {
    opacity: 0.45,
  },
  submitLabel: {
    fontSize: typography.small,
    fontWeight: '600',
    color: '#fff',
  },
});
