import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { APP_ROUTES } from '@/navigation/routes';
import { useBrainBuddies } from '@/state/brainBuddiesContext';
import { colors, radii, spacing, typography } from '@/theme/tokens';

function formatDate(iso: string | null) {
  if (!iso) return 'Recently added';
  return new Date(iso).toLocaleDateString();
}

export function BrainBuddiesScreen() {
  const router = useRouter();
  const { buddies, loading, refreshBuddies } = useBrainBuddies();

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.heading}>Brain Buddies</Text>
        <Text style={styles.body}>
          Keep trusted partners close for future daily duos.
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.subheading}>Saved partners</Text>
          <Pressable onPress={() => void refreshBuddies()}>
            <Text style={styles.linkText}>Refresh</Text>
          </Pressable>
        </View>

        {loading ? (
          <Text style={styles.meta}>Loading partners...</Text>
        ) : buddies.length === 0 ? (
          <Text style={styles.meta}>
            No brain buddies yet. Add a respectful partner from your results screen.
          </Text>
        ) : (
          buddies.map(({ relationship, user }) => (
            <View key={relationship.id} style={styles.buddyRow}>
              <View>
                <Text style={styles.name}>{user.displayName}</Text>
                <Text style={styles.meta}>Last played: {formatDate(relationship.lastPlayedTogetherAt)}</Text>
              </View>
              <Text style={styles.language}>{user.language.toUpperCase()}</Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primaryButton} onPress={() => router.push(APP_ROUTES.home)}>
          <Text style={styles.primaryButtonText}>Back to Home</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => router.push(APP_ROUTES.safetyReport)}>
          <Text style={styles.secondaryButtonText}>Open Safety Center</Text>
        </Pressable>
      </View>
    </ScrollView>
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
  heading: { fontSize: typography.title, color: colors.text, fontWeight: '700' },
  subheading: { fontSize: typography.body, color: colors.text, fontWeight: '700' },
  body: { fontSize: typography.body, color: colors.textMuted, lineHeight: 22 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkText: { fontSize: typography.caption, color: colors.accent, fontWeight: '600' },
  buddyRow: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.sm,
    backgroundColor: colors.background,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { fontSize: typography.body, color: colors.text, fontWeight: '600' },
  meta: { fontSize: typography.caption, color: colors.textMuted },
  language: { fontSize: typography.caption, color: colors.textSecondary, fontWeight: '700' },
  actions: { gap: spacing.sm },
  primaryButton: {
    minHeight: 46,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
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
