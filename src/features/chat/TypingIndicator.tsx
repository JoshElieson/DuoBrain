import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../theme/tokens';

const DOT_SIZE = 6;
const ANIMATION_MS = 420;

export interface TypingIndicatorProps {
  partnerDisplayName: string;
}

export function TypingIndicator({ partnerDisplayName }: TypingIndicatorProps) {
  const dot1 = useRef(new Animated.Value(0.35)).current;
  const dot2 = useRef(new Animated.Value(0.35)).current;
  const dot3 = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const pulse = (value: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration: ANIMATION_MS,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0.35,
            duration: ANIMATION_MS,
            useNativeDriver: true,
          }),
        ]),
      );

    const animations = [pulse(dot1, 0), pulse(dot2, 140), pulse(dot3, 280)];
    animations.forEach((anim) => anim.start());
    return () => animations.forEach((anim) => anim.stop());
  }, [dot1, dot2, dot3]);

  return (
    <View style={styles.row} accessibilityLabel={`${partnerDisplayName} is typing`}>
      <View style={styles.bubble}>
        <Text style={styles.label}>{partnerDisplayName}</Text>
        <View style={styles.dots}>
          {[dot1, dot2, dot3].map((opacity, index) => (
            <Animated.View key={index} style={[styles.dot, { opacity }]} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: spacing.xs,
  },
  bubble: {
    maxWidth: '85%',
    backgroundColor: colors.partnerBubble,
    borderRadius: radius.lg,
    borderBottomLeftRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: DOT_SIZE + 2,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: colors.textMuted,
  },
});
