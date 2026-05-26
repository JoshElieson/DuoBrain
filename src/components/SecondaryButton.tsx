import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radii, spacing, typography } from '../theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
}

export function SecondaryButton({ label, onPress }: ButtonProps) {
  return (
    <Pressable style={({ pressed }) => [styles.base, pressed && styles.pressed]} onPress={onPress}>
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radii.full,
    backgroundColor: colors.secondaryAction,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  pressed: { opacity: 0.85 },
  text: {
    color: colors.text,
    fontSize: typography.size.body,
    fontWeight: typography.weight.semibold,
  },
});
