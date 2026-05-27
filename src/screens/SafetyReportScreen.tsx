import React, { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ReportUserModal, SafetyExplainer, toSafetyReportFields } from '@/features/safety';
import { APP_ROUTES } from '@/navigation/routes';
import { safetyService } from '@/services/safetyService';
import { useBrainBuddies } from '@/state/brainBuddiesContext';
import { colors, radii, spacing, typography } from '@/theme/tokens';

const MOCK_PARTNER_ID = 'user-jordan-02';
const MOCK_PARTNER_NAME = 'Partner';
const MOCK_SESSION_ID = 'session-mock-active-001';

export function SafetyReportScreen() {
  const router = useRouter();
  const { currentUser } = useBrainBuddies();
  const [reportOpen, setReportOpen] = useState(false);
  const reportButtonRef = useRef<View>(null);

  return (
    <>
      <ScrollView style={styles.root} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.heading}>Safety Center</Text>
          <Text style={styles.body}>
            Use reports and blocks when a partner crosses comfort or respect boundaries.
          </Text>
        </View>

        <SafetyExplainer />

        <View style={styles.card}>
          <Pressable
            ref={reportButtonRef}
            style={styles.primaryButton}
            onPress={() => setReportOpen(true)}
          >
            <Text style={styles.primaryButtonText}>Submit a safety report</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={async () => {
              await safetyService.blockUser({
                blockerId: currentUser.id,
                blockedUserId: MOCK_PARTNER_ID,
              });
              Alert.alert('Partner blocked', 'This block is saved as a moderation contract stub.');
            }}
          >
            <Text style={styles.secondaryButtonText}>Block a partner</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Pressable style={styles.secondaryButton} onPress={() => router.push(APP_ROUTES.puzzleRoom)}>
            <Text style={styles.secondaryButtonText}>Back to Puzzle Room</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => router.push(APP_ROUTES.home)}>
            <Text style={styles.secondaryButtonText}>Go Home</Text>
          </Pressable>
        </View>
      </ScrollView>

      <ReportUserModal
        visible={reportOpen}
        anchorRef={reportButtonRef}
        partnerDisplayName={MOCK_PARTNER_NAME}
        onClose={() => setReportOpen(false)}
        onSubmitReport={async ({ reasons, details }) => {
          const report = toSafetyReportFields(reasons, details);
          await safetyService.submitSafetyReport({
            reporterId: currentUser.id,
            reportedUserId: MOCK_PARTNER_ID,
            sessionId: MOCK_SESSION_ID,
            ...report,
          });
          Alert.alert('Report submitted', 'Thanks for helping us keep partner chats safe and respectful.');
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
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  heading: { fontSize: typography.title, fontWeight: '700', color: colors.text },
  body: { fontSize: typography.body, color: colors.textMuted, lineHeight: 22 },
  primaryButton: {
    minHeight: 46,
    borderRadius: radii.md,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  primaryButtonText: { color: '#fff', fontSize: typography.body, fontWeight: '700' },
  secondaryButton: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  secondaryButtonText: { color: colors.text, fontSize: typography.body, fontWeight: '600' },
});
