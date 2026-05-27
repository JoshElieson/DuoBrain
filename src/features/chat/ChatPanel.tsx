import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { ChatMessage } from '../../types/chat';
import { formatChatTimestamp } from '../../utils/formatChatTimestamp';
import { safetyService } from '../../services/safetyService';

import { ICEBREAKER_PROMPTS } from './icebreakers';
import { TypingIndicator } from './TypingIndicator';

const COMPOSE_BAR_HEIGHT = 48;
const SEND_BUTTON_SIZE = 36;

export interface ChatPanelProps {
  currentUserId: string;
  partnerDisplayName: string;
  messages: ChatMessage[];
  onSendMessage: (body: string) => void;
  /** When few user messages, show cooperative icebreakers */
  icebreakerThreshold?: number;
  profanityMode?: 'block' | 'mask';
  onProfanityBlocked?: () => void;
  /** Optional link to reporting from chat header */
  onPressReport?: () => void;
  /** Compact mode for embedding in puzzle room */
  compact?: boolean;
  /** Hide the built-in header when the parent renders partner context */
  hideHeader?: boolean;
  /** When true, shows an animated … indicator above the compose bar */
  partnerIsTyping?: boolean;
  /** Called when the local user starts or stops typing in the compose field */
  onTypingChange?: (isTyping: boolean) => void;
}

function isOwnMessage(m: ChatMessage, currentUserId: string): boolean {
  return m.type === 'user' && m.senderId === currentUserId;
}

export function ChatPanel({
  currentUserId,
  partnerDisplayName,
  messages,
  onSendMessage,
  icebreakerThreshold = 4,
  profanityMode = 'mask',
  onProfanityBlocked,
  onPressReport,
  compact = false,
  hideHeader = false,
  partnerIsTyping = false,
  onTypingChange,
}: ChatPanelProps) {
  const [draft, setDraft] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const typingActiveRef = useRef(false);
  const typingStartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const userMessageCount = messages.filter((m) => m.type === 'user').length;
  const showIcebreakers = userMessageCount < icebreakerThreshold;

  useEffect(() => {
    if (messages.length === 0) return;
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, [messages.length]);

  useEffect(() => {
    if (!partnerIsTyping) return;
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, [partnerIsTyping]);

  const clearTypingTimers = useCallback(() => {
    if (typingStartTimerRef.current) {
      clearTimeout(typingStartTimerRef.current);
      typingStartTimerRef.current = null;
    }
    if (typingStopTimerRef.current) {
      clearTimeout(typingStopTimerRef.current);
      typingStopTimerRef.current = null;
    }
  }, []);

  const setLocalTyping = useCallback(
    (active: boolean) => {
      if (!onTypingChange || typingActiveRef.current === active) return;
      typingActiveRef.current = active;
      onTypingChange(active);
    },
    [onTypingChange],
  );

  const handleDraftChange = useCallback(
    (text: string) => {
      setDraft(text);
      if (!onTypingChange) return;

      clearTypingTimers();

      if (!text.trim()) {
        setLocalTyping(false);
        return;
      }

      typingStartTimerRef.current = setTimeout(() => {
        typingStartTimerRef.current = null;
        setLocalTyping(true);
      }, 300);

      typingStopTimerRef.current = setTimeout(() => {
        typingStopTimerRef.current = null;
        setLocalTyping(false);
      }, 2000);
    },
    [clearTypingTimers, onTypingChange, setLocalTyping],
  );

  useEffect(() => () => clearTypingTimers(), [clearTypingTimers]);

  const handleSend = useCallback(() => {
    const moderation = safetyService.moderateChatMessage({ text: draft, mode: profanityMode });
    if (!moderation.accepted) {
      if (moderation.reason === 'blocked') onProfanityBlocked?.();
      return;
    }
    const text = moderation.text;
    if (!text.trim()) return;
    clearTypingTimers();
    setLocalTyping(false);
    onSendMessage(text);
    setDraft('');
  }, [clearTypingTimers, draft, onProfanityBlocked, onSendMessage, profanityMode, setLocalTyping]);

  const applyPrompt = useCallback((prompt: string) => {
    setDraft((d) => (d.trim() ? `${d.trim()} ` : '') + prompt);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ChatMessage }) => {
      if (item.type === 'system') {
        return (
          <View style={styles.systemRow}>
            <Text style={styles.systemText}>{item.body}</Text>
          </View>
        );
      }

      const own = isOwnMessage(item, currentUserId);
      return (
        <View
          style={[styles.bubbleRow, own ? styles.bubbleRowOwn : styles.bubbleRowPartner]}
        >
          <View style={[styles.bubble, own ? styles.bubbleOwn : styles.bubblePartner]}>
            {!own && (
              <Text style={styles.bubbleLabel}>{partnerDisplayName}</Text>
            )}
            <Text style={styles.bubbleBody}>{item.body}</Text>
            <Text style={styles.timestamp}>{formatChatTimestamp(item.createdAt)}</Text>
          </View>
        </View>
      );
    },
    [currentUserId, partnerDisplayName]
  );

  const keyExtractor = useCallback((item: ChatMessage) => item.id, []);
  const canSend = draft.trim().length > 0;

  const useKeyboardAvoiding = Platform.OS === 'ios' && !hideHeader;
  const Container = useKeyboardAvoiding ? KeyboardAvoidingView : View;
  const containerProps = useKeyboardAvoiding
    ? {
        behavior: 'padding' as const,
        keyboardVerticalOffset: compact ? 0 : 64,
      }
    : {};

  return (
    <Container
      {...containerProps}
      style={[styles.root, compact && styles.rootCompact, hideHeader && styles.rootEmbedded]}
    >
      {hideHeader ? null : (
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Partner chat</Text>
          <Text style={styles.headerSubtitle}>Text only · stay on the puzzle</Text>
          {onPressReport ? (
            <Pressable onPress={onPressReport} hitSlop={8} style={styles.reportLink}>
              <Text style={styles.reportLinkText}>Report</Text>
            </Pressable>
          ) : null}
        </View>
      )}

      <FlatList
        ref={listRef}
        style={styles.messageList}
        data={messages}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: false })
        }
        ListFooterComponent={
          partnerIsTyping ? <TypingIndicator partnerDisplayName={partnerDisplayName} /> : null
        }
      />

      <View style={styles.composeFooter}>
        {showIcebreakers ? (
          <View style={styles.icebreakerChips}>
            {ICEBREAKER_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt}
                onPress={() => applyPrompt(prompt)}
                style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
              >
                <Text style={styles.chipText}>{prompt}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={[styles.composeRow, showIcebreakers && styles.composeRowWithPrompts]}>
          <View style={styles.inputCapsule}>
            <TextInput
              value={draft}
              onChangeText={handleDraftChange}
              placeholder="Message your partner…"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              maxLength={2000}
              editable
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />
            <Pressable
              onPress={handleSend}
              disabled={!canSend}
              style={({ pressed }) => [
                styles.sendCircle,
                !canSend && styles.sendCircleDisabled,
                pressed && canSend && styles.sendCirclePressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Send message"
            >
              <Ionicons name="arrow-up" size={20} color="#fff" />
            </Pressable>
          </View>
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    minHeight: 280,
  },
  rootCompact: {
    minHeight: 220,
  },
  rootEmbedded: {
    borderWidth: 0,
    borderRadius: 0,
    flex: 1,
    minHeight: 0,
  },
  messageList: {
    flex: 1,
    minHeight: 0,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  headerTitle: {
    fontSize: typography.title,
    fontWeight: '600',
    color: colors.text,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  reportLink: {
    position: 'absolute',
    right: spacing.lg,
    top: spacing.md,
    paddingVertical: spacing.xs,
  },
  reportLinkText: {
    fontSize: typography.small,
    fontWeight: '600',
    color: colors.accent,
  },
  composeFooter: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  icebreakerChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    maxWidth: '100%',
  },
  chipPressed: {
    backgroundColor: colors.accentMuted,
  },
  chipText: {
    fontSize: typography.small,
    color: colors.text,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
    flexGrow: 1,
  },
  bubbleRow: {
    marginBottom: spacing.md,
    flexDirection: 'row',
  },
  bubbleRowOwn: {
    justifyContent: 'flex-end',
  },
  bubbleRowPartner: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bubbleOwn: {
    backgroundColor: colors.ownBubble,
    borderBottomRightRadius: radius.sm,
  },
  bubblePartner: {
    backgroundColor: colors.partnerBubble,
    borderBottomLeftRadius: radius.sm,
  },
  bubbleLabel: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 2,
  },
  bubbleBody: {
    fontSize: typography.body,
    color: colors.text,
  },
  timestamp: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.textMuted,
    alignSelf: 'flex-end',
  },
  systemRow: {
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  systemText: {
    textAlign: 'center',
    fontSize: typography.small,
    color: colors.textMuted,
    lineHeight: typography.lineHeight.small,
  },
  composeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  composeRowWithPrompts: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  inputCapsule: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: COMPOSE_BAR_HEIGHT,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    height: COMPOSE_BAR_HEIGHT,
    paddingVertical: 0,
    fontSize: typography.body,
    color: colors.text,
    backgroundColor: 'transparent',
    ...Platform.select({
      web: { outlineStyle: 'none' as const },
      default: {},
    }),
  },
  sendCircle: {
    width: SEND_BUTTON_SIZE,
    height: SEND_BUTTON_SIZE,
    borderRadius: SEND_BUTTON_SIZE / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendCirclePressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
  sendCircleDisabled: {
    opacity: 0.4,
  },
});
