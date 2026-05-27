import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radii } from '@/theme/tokens';

export interface HeaderActionProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  /** When true, icon uses accent/danger color; otherwise muted until acted on. */
  active?: boolean;
  tone?: 'accent' | 'danger' | 'commend';
  buttonRef?: React.RefObject<View>;
}

function activeIconColor(tone: 'accent' | 'danger' | 'commend'): string {
  if (tone === 'danger') return colors.danger;
  if (tone === 'commend') return colors.commend;
  return colors.accent;
}

export function HeaderAction({
  icon,
  label,
  onPress,
  active = false,
  tone = 'accent',
  buttonRef,
}: HeaderActionProps) {
  const iconColor = !active ? colors.textMuted : activeIconColor(tone);

  return (
    <Pressable
      ref={buttonRef as React.Ref<View>}
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={({ pressed, hovered }) => [
        styles.headerAction,
        active && styles.headerActionActive,
        !active && hovered && styles.headerActionHovered,
        active && hovered && tone === 'accent' && styles.headerActionHoveredAccent,
        active && hovered && tone === 'commend' && styles.headerActionHoveredCommend,
        active && hovered && tone === 'danger' && styles.headerActionHoveredDanger,
        pressed && styles.headerActionPressed,
      ]}
    >
      <Ionicons name={icon} size={22} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...Platform.select({
      web: {
        cursor: 'pointer' as const,
        transition: 'background-color 0.15s ease, border-color 0.15s ease',
      },
      default: {},
    }),
  },
  headerActionHovered: {
    backgroundColor: colors.backgroundSoft,
    borderColor: colors.textMuted,
  },
  headerActionHoveredAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  headerActionHoveredCommend: {
    backgroundColor: colors.commendSurface,
    borderColor: colors.commend,
  },
  headerActionHoveredDanger: {
    backgroundColor: colors.dangerSurface,
    borderColor: colors.danger,
  },
  headerActionActive: {
    borderColor: colors.border,
  },
  headerActionPressed: {
    opacity: 0.88,
  },
});
