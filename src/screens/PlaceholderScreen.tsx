import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Card, PrimaryButton, Screen, SecondaryButton, SectionHeader } from '../components';
import { APP_ROUTES, type AppRoute } from '../navigation/routes';
import { colors, spacing, typography } from '../theme';

interface NavItem {
  label: string;
  route: AppRoute;
}

interface PlaceholderScreenProps {
  title: string;
  subtitle: string;
  description: string;
  primaryAction?: NavItem;
  secondaryAction?: NavItem;
  quickLinks?: NavItem[];
}

export function PlaceholderScreen({
  title,
  subtitle,
  description,
  primaryAction,
  secondaryAction,
  quickLinks = [],
}: PlaceholderScreenProps) {
  const router = useRouter();

  return (
    <Screen title={title} subtitle={subtitle}>
      <Card>
        <Text style={styles.description}>{description}</Text>
        {primaryAction ? (
          <PrimaryButton label={primaryAction.label} onPress={() => router.push(primaryAction.route)} />
        ) : null}
        {secondaryAction ? (
          <SecondaryButton
            label={secondaryAction.label}
            onPress={() => router.push(secondaryAction.route)}
          />
        ) : null}
      </Card>

      {quickLinks.length > 0 ? (
        <Card>
          <SectionHeader title="Explore app shell" subtitle="All MVP placeholders are wired." />
          <View style={styles.linkWrap}>
            {quickLinks.map((item) => (
              <SecondaryButton key={item.route} label={item.label} onPress={() => router.push(item.route)} />
            ))}
          </View>
        </Card>
      ) : null}

      <Text style={styles.meta}>No auth, backend, or puzzle logic yet — this is the scaffold layer.</Text>
    </Screen>
  );
}

export const defaultQuickLinks: NavItem[] = [
  { label: 'Home / Daily Duo', route: APP_ROUTES.home },
  { label: 'Matchmaking', route: APP_ROUTES.matchmaking },
  { label: 'Puzzle Room', route: APP_ROUTES.puzzleRoom },
  { label: 'Results', route: APP_ROUTES.results },
  { label: 'Profile', route: APP_ROUTES.profile },
  { label: 'Brain Buddies', route: APP_ROUTES.brainBuddies },
  { label: 'Safety / Report', route: APP_ROUTES.safetyReport },
];

const styles = StyleSheet.create({
  description: {
    color: colors.textSecondary,
    fontSize: typography.size.body,
    lineHeight: typography.lineHeight.body,
  },
  linkWrap: { gap: spacing.sm },
  meta: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    paddingHorizontal: spacing.md,
  },
});
