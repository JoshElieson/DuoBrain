import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatPanel } from '@/features/chat';
import { GameCompleteModal, HeaderAction } from '@/features/game';
import { ReportUserModal, toSafetyReportFields } from '@/features/safety';
import { safetyService } from '@/services/safetyService';
import { useBrainBuddies } from '@/state/brainBuddiesContext';
import { usePuzzleRoom } from '@/state/puzzleRoomContext';
import { colors, radii, space, typography } from '@/theme/tokens';

const CHAT_COLUMN_WIDTH = 340;
/** Native tablets / landscape; web uses a lower bar so chat stays beside the game. */
const SIDE_BY_SIDE_BREAKPOINT = Platform.OS === 'web' ? 480 : 720;
const CHAT_MIN_HEIGHT = 320;
const LAYOUT_PADDING = space.md;
const WEB_HEADER_ALLOWANCE = 56;

function partnerInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function presenceLabel(presence: 'online' | 'away' | 'disconnected'): string {
  if (presence === 'online') return 'Online';
  if (presence === 'away') return 'Away';
  return 'Disconnected';
}

function presenceColor(presence: 'online' | 'away' | 'disconnected'): string {
  if (presence === 'online') return colors.accent;
  if (presence === 'away') return colors.warning;
  return colors.textSubtle;
}

interface PartnerProfileHeaderProps {
  displayName: string;
  presence: 'online' | 'away' | 'disconnected';
  friendActive: boolean;
  reportSubmitted: boolean;
  onToggleFriend: () => void;
  onPressReport: () => void;
  reportButtonRef?: React.RefObject<View>;
  compact?: boolean;
}

function PartnerProfileHeader({
  displayName,
  presence,
  friendActive,
  reportSubmitted,
  onToggleFriend,
  onPressReport,
  reportButtonRef,
  compact = false,
}: PartnerProfileHeaderProps) {
  return (
    <View style={[styles.profileHeader, compact && styles.profileHeaderCompact]}>
      <View style={styles.profileRow}>
        <View style={[styles.avatar, compact && styles.avatarCompact]}>
          <Text style={[styles.avatarText, compact && styles.avatarTextCompact]}>
            {partnerInitials(displayName)}
          </Text>
        </View>
        <View style={styles.profileMeta}>
          <Text style={styles.profileName} numberOfLines={1}>
            {displayName}
          </Text>
          <View style={styles.presenceRow}>
            <View style={[styles.presenceDot, { backgroundColor: presenceColor(presence) }]} />
            <Text style={styles.presenceText}>{presenceLabel(presence)}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <HeaderAction
            icon={friendActive ? 'checkmark-circle' : 'person-add'}
            label={friendActive ? 'Remove Brain Buddy' : 'Add as friend'}
            onPress={onToggleFriend}
            active={friendActive}
            tone="accent"
          />
          <HeaderAction
            icon={reportSubmitted ? 'checkmark-circle' : 'flag'}
            label={reportSubmitted ? 'Clear report' : 'Report partner'}
            onPress={onPressReport}
            active={reportSubmitted}
            tone="danger"
            buttonRef={reportButtonRef}
          />
        </View>
      </View>
      {compact ? null : <Text style={styles.chatSectionLabel}>Chat</Text>}
    </View>
  );
}

export function PuzzleRoomScreen() {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const chatAside = width >= SIDE_BY_SIDE_BREAKPOINT;

  const {
    loading,
    session,
    currentUserId,
    partnerId,
    partnerDisplayName,
    partnerPresence,
    puzzleDateAvailable,
    messages,
    partnerIsTyping,
    isGameComplete,
    refreshRoom,
    sendMessage,
    notifyTyping,
  } = usePuzzleRoom();
  const { addBuddy, removeBuddy, currentUser, isBuddy } = useBrainBuddies();

  const [reportOpen, setReportOpen] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [gameCompleteDismissed, setGameCompleteDismissed] = useState(false);
  const reportButtonRef = useRef<View>(null);
  const friendActive = partnerId ? isBuddy(partnerId) : false;

  const onToggleFriend = async () => {
    if (!partnerId) return;
    if (friendActive) {
      await removeBuddy(partnerId);
      return;
    }
    await addBuddy(partnerId);
    Alert.alert('Brain Buddy saved', `${partnerDisplayName} is now available for future duos.`);
  };

  const onPressReport = () => {
    if (reportSubmitted) {
      setReportSubmitted(false);
      return;
    }
    setReportOpen(true);
  };

  useEffect(() => {
    if (!session && !loading) {
      void refreshRoom();
    }
  }, [loading, refreshRoom, session]);

  useEffect(() => {
    if (!isGameComplete) {
      setGameCompleteDismissed(false);
    }
  }, [isGameComplete]);

  useEffect(() => {
    setReportSubmitted(false);
  }, [session?.id]);

  const gameSquareSize = useMemo(() => {
    const horizontalInset = LAYOUT_PADDING * 2;
    const verticalInset = LAYOUT_PADDING * 2;
    const gap = LAYOUT_PADDING;
    const headerInset = isWeb ? WEB_HEADER_ALLOWANCE : 0;
    const availableHeight = Math.max(200, height - verticalInset - headerInset);

    if (chatAside) {
      const pairMaxWidth = width - horizontalInset;
      const maxFromWidth = pairMaxWidth - CHAT_COLUMN_WIDTH - gap;
      return Math.max(160, Math.min(maxFromWidth, availableHeight));
    }

    const maxWidth = Math.min(width - horizontalInset, 480);
    const reservedForChat = CHAT_MIN_HEIGHT + gap;
    const maxFromHeight = availableHeight - reservedForChat;
    return Math.max(160, Math.min(maxWidth, maxFromHeight));
  }, [chatAside, height, isWeb, width]);

  const pairedSizeStyle = useMemo(
    () => ({ width: gameSquareSize, height: gameSquareSize }),
    [gameSquareSize],
  );

  const chatPairedSizeStyle = useMemo(
    () => ({ width: CHAT_COLUMN_WIDTH, height: gameSquareSize }),
    [gameSquareSize],
  );

  if (!session || !currentUserId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingCard}>
          <Text style={styles.metaText}>{loading ? 'Loading room...' : 'Preparing room...'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const gameSquare = (
    <View style={[styles.gameSquare, pairedSizeStyle]}>
      <Text style={styles.gameLabel}>Game</Text>
    </View>
  );

  const chatPanel = (
    <>
      <PartnerProfileHeader
        displayName={partnerDisplayName}
        presence={partnerPresence}
        friendActive={friendActive}
        reportSubmitted={reportSubmitted}
        onToggleFriend={() => void onToggleFriend()}
        onPressReport={onPressReport}
        reportButtonRef={reportButtonRef}
        compact={chatAside}
      />
      <View style={styles.chatPanelWrap}>
        <ChatPanel
          currentUserId={currentUserId}
          partnerDisplayName={partnerDisplayName}
          messages={messages}
          onSendMessage={(body) => void sendMessage(body)}
          onProfanityBlocked={() =>
            Alert.alert('Message blocked', 'Please keep chat respectful and puzzle-focused.')
          }
          partnerIsTyping={partnerIsTyping}
          onTypingChange={notifyTyping}
          compact
          hideHeader
        />
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
      {chatAside ? (
        <View style={styles.stage}>
          <View style={[styles.playArea, { height: gameSquareSize }]}>
            {gameSquare}
            <View style={[styles.chatPaired, chatPairedSizeStyle]}>{chatPanel}</View>
          </View>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.layoutStack}
          keyboardShouldPersistTaps="handled"
        >
          {gameSquare}
          <View style={styles.chatStacked}>{chatPanel}</View>
        </ScrollView>
      )}

      <ReportUserModal
        visible={reportOpen}
        anchorRef={reportButtonRef}
        partnerDisplayName={partnerDisplayName}
        onClose={() => setReportOpen(false)}
        onSubmitReport={async ({ reasons, details }) => {
          if (!partnerId) return;
          const report = toSafetyReportFields(reasons, details);
          await safetyService.submitSafetyReport({
            reporterId: currentUser.id,
            reportedUserId: partnerId,
            sessionId: session.id,
            ...report,
          });
          setReportSubmitted(true);
          Alert.alert('Report submitted', 'Thanks for helping keep partner play safe.');
        }}
      />

      {partnerId ? (
        <GameCompleteModal
          visible={isGameComplete && !gameCompleteDismissed}
          sessionId={session.id}
          currentUserId={currentUserId}
          partnerId={partnerId}
          partnerDisplayName={partnerDisplayName}
          partnerPresence={partnerPresence}
          puzzleDateAvailable={puzzleDateAvailable}
          messages={messages}
          onSendMessage={(body) => void sendMessage(body)}
          onClose={() => setGameCompleteDismissed(true)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scroll: {
    flex: 1,
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: LAYOUT_PADDING,
    minHeight: 0,
  },
  playArea: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: LAYOUT_PADDING,
    maxWidth: '100%',
  },
  layoutStack: {
    padding: LAYOUT_PADDING,
    gap: LAYOUT_PADDING,
    flexGrow: 1,
  },
  loadingCard: {
    margin: space.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: typography.size.caption,
    fontWeight: '500',
  },
  gameSquare: {
    flexShrink: 0,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameLabel: {
    fontSize: typography.size.hero,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  chatPaired: {
    flexShrink: 0,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  chatStacked: {
    minHeight: CHAT_MIN_HEIGHT,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  profileHeader: {
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    gap: space.sm,
  },
  profileHeaderCompact: {
    paddingTop: space.sm,
    paddingBottom: space.xs,
    gap: 0,
  },
  avatarCompact: {
    width: 36,
    height: 36,
  },
  avatarTextCompact: {
    fontSize: typography.size.caption,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: typography.size.subtitle,
    fontWeight: '700',
    color: colors.accent,
  },
  profileMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  profileName: {
    fontSize: typography.size.subtitle,
    fontWeight: '700',
    color: colors.text,
  },
  presenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  presenceDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  presenceText: {
    fontSize: typography.size.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    flexShrink: 0,
  },
  chatSectionLabel: {
    fontSize: typography.size.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  chatPanelWrap: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
});

export default PuzzleRoomScreen;
