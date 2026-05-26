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

import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { ChatMessage } from '../../types/chat';
import { formatChatTimestamp } from '../../utils/formatChatTimestamp';
import { safetyService } from '../../services/safetyService';

import { ICEBREAKER_PROMPTS } from './icebreakers';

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
}: ChatPanelProps) {
  const [draft, setDraft] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const userMessageCount = messages.filter((m) => m.type === 'user').length;
  const showIcebreakers = userMessageCount < icebreakerThreshold;

  useEffect(() => {
    if (messages.length === 0) return;
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, [messages.length]);

  const handleSend = useCallback(() => {
    const moderation = safetyService.moderateChatMessage({ text: draft, mode: profanityMode });
    if (!moderation.accepted) {
      if (moderation.reason === 'blocked') onProfanityBlocked?.();
      return;
    }
    const text = moderation.text;
    if (!text.trim()) return;
    onSendMessage(text);
    setDraft('');
  }, [draft, onProfanityBlocked, onSendMessage, profanityMode]);

  const applyPrompt = useCallback((prompt: string) => {
    setDraft((d) => (d.trim() ? `${d.trim()} ` : '') + prompt);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ChatMessage }) => {
      if (item.type === 'system') {
        return (
          <View style={styles.systemRow}>
            <Text style={styles.systemText}>{item.body}</Text>
            <Text style={styles.timestampMuted}>
              {formatChatTimestamp(item.createdAt)}
            </Text>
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

  return (
    <KeyboardAvoidingView
      style={[styles.root, compact && styles.rootCompact]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={compact ? 0 : 64}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Partner chat</Text>
        <Text style={styles.headerSubtitle}>Text only · stay on the puzzle</Text>
        {onPressReport ? (
          <Pressable onPress={onPressReport} hitSlop={8} style={styles.reportLink}>
            <Text style={styles.reportLinkText}>Report</Text>
          </Pressable>
        ) : null}
      </View>

      {showIcebreakers ? (
        <View style={styles.icebreakerSection}>
          <Text style={styles.icebreakerLabel}>Icebreakers</Text>
          <View style={styles.icebreakerChips}>
            {ICEBREAKER_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt}
                onPress={() => applyPrompt(prompt)}
                style={({ pressed }) => [
                  styles.chip,
                  pressed && styles.chipPressed,
                ]}
              >
                <Text style={styles.chipText}>{prompt}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: false })
        }
      />

      <View style={styles.inputRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Message your partner…"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          multiline
          maxLength={2000}
          editable
        />
        <Pressable
          onPress={handleSend}
          style={({ pressed }) => [
            styles.sendButton,
            pressed && styles.sendButtonPressed,
          ]}
        >
          <Text style={styles.sendButtonLabel}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
  icebreakerSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  icebreakerLabel: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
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
  timestampMuted: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  systemRow: {
    alignSelf: 'center',
    marginBottom: spacing.md,
    maxWidth: '92%',
  },
  systemText: {
    textAlign: 'center',
    fontSize: typography.small,
    color: colors.textSecondary,
    backgroundColor: colors.surfaceMuted,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  sendButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  sendButtonPressed: {
    opacity: 0.88,
  },
  sendButtonLabel: {
    color: '#fff',
    fontSize: typography.body,
    fontWeight: '600',
  },
});
