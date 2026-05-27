import React, { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  PartnerRating,
  type PartnerRatingChoice,
  ReportUserModal,
  SafetyExplainer,
  toSafetyReportFields,
} from '@/features/safety';
import { mockPuzzleSession } from '@/data/mockSession';
import { mockUsers } from '@/data/mockUsers';
import { APP_ROUTES } from '@/navigation/routes';
import { safetyService } from '@/services/safetyService';
import { socialService } from '@/services/socialService';
import { useBrainBuddies } from '@/state/brainBuddiesContext';
import { colors, radii, spacing, typography } from '@/theme/tokens';

function formatDuration(startedAt: string, completedAt: string | null) {
  if (!completedAt) return 'In progress';
  const elapsedMs = new Date(completedAt).getTime() - new Date(startedAt).getTime();
  const mins = Math.floor(elapsedMs / 60000);
  const secs = Math.floor((elapsedMs % 60000) / 1000);
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function ResultsScreen() {
  const router = useRouter();
  const { addBuddy, currentUser, isBuddy } = useBrainBuddies();
  const [rating, setRating] = useState<PartnerRatingChoice | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const reportButtonRef = useRef<View>(null);

  const me = mockUsers.find((u) => u.id === mockPuzzleSession.playerAId)!;
  const partner = mockUsers.find((u) => u.id === mockPuzzleSession.playerBId)!;
  const completedAt = '2026-05-25T18:17:33.000Z';
  const alreadyBuddy = isBuddy(partner.id);
  const ratingToScore: Record<PartnerRatingChoice, number> = { great: 5, okay: 3, problematic: 1 };

  return (
    <>
      <ScrollView style={styles.root} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.heading}>Daily Duo Results</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Completion time</Text>
            <Text style={styles.value}>{formatDuration(mockPuzzleSession.startedAt, completedAt)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Partner</Text>
            <Text style={styles.value}>{partner.displayName}</Text>
          </View>
          <Text style={styles.teamworkBody}>
            {me.displayName} and {partner.displayName} combined clues really well today.
          </Text>
        </View>

        <SafetyExplainer />

        <PartnerRating
          partnerDisplayName={partner.displayName}
          selected={rating}
          onSelect={async (choice) => {
            setRating(choice);
            await socialService.submitPartnerRating({
              sessionId: mockPuzzleSession.id,
              raterId: currentUser.id,
              rateeId: partner.id,
              score: ratingToScore[choice],
            });
          }}
          onReportOrBlock={() => setReportOpen(true)}
          reportButtonRef={reportButtonRef}
        />

        <View style={styles.actionsCard}>
          <Pressable
            style={[styles.actionButton, alreadyBuddy && styles.actionButtonDisabled]}
            onPress={async () => {
              await addBuddy(partner.id);
              Alert.alert('Brain Buddy saved', `${partner.displayName} is now available for future duos.`);
            }}
            disabled={alreadyBuddy}
          >
            <Text style={styles.actionButtonText}>
              {alreadyBuddy ? 'Already a Brain Buddy' : 'Add partner as Brain Buddy'}
            </Text>
          </Pressable>
          <Pressable style={styles.secondaryActionButton} onPress={() => router.push(APP_ROUTES.home)}>
            <Text style={styles.secondaryActionText}>Return home</Text>
          </Pressable>
        </View>
      </ScrollView>

      <ReportUserModal
        visible={reportOpen}
        anchorRef={reportButtonRef}
        partnerDisplayName={partner.displayName}
        onClose={() => setReportOpen(false)}
        onSubmitReport={async ({ reasons, details }) => {
          const report = toSafetyReportFields(reasons, details);
          await safetyService.submitSafetyReport({
            reporterId: currentUser.id,
            reportedUserId: partner.id,
            sessionId: mockPuzzleSession.id,
            ...report,
          });
          Alert.alert('Report submitted', 'Thanks for helping keep partner play respectful and safe.');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  heading: { fontSize: typography.title, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 2 },
  label: { color: colors.textMuted, fontSize: typography.caption },
  value: { color: colors.text, fontSize: typography.body, fontWeight: '600' },
  teamworkBody: { color: colors.textMuted, fontSize: typography.body, lineHeight: 22 },
  actionsCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  actionButton: {
    minHeight: 46,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  actionButtonDisabled: { backgroundColor: colors.textSubtle },
  actionButtonText: { color: '#fff', fontSize: typography.body, fontWeight: '700' },
  secondaryActionButton: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  secondaryActionText: { color: colors.text, fontSize: typography.body, fontWeight: '600' },
});

export default ResultsScreen;
