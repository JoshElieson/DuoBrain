import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Modal, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ChatPanel } from '@/features/chat';
import { HeaderAction } from '@/features/game/HeaderAction';
import { ReportUserModal, toSafetyReportFields } from '@/features/safety';
import { safetyService } from '@/services/safetyService';
import { socialService } from '@/services/socialService';
import { useBrainBuddies } from '@/state/brainBuddiesContext';
import { colors, radii, space, typography } from '@/theme/tokens';
import type { ChatMessage } from '@/types/chat';
import type { PartnerPresence } from '@/types/puzzle';
import { formatPuzzleDate } from '@/utils/puzzleHelpers';

export interface GameCompleteModalProps {
  visible: boolean;
  sessionId: string;
  currentUserId: string;
  partnerId: string;
  partnerDisplayName: string;
  partnerPresence: PartnerPresence;
  puzzleDateAvailable: string;
  messages: ChatMessage[];
  onSendMessage: (body: string) => void;
  onClose: () => void;
}

function partnerInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function presenceLabel(presence: PartnerPresence): string {
  if (presence === 'online') return 'Online';
  if (presence === 'away') return 'Away';
  return 'Disconnected';
}

function presenceColor(presence: PartnerPresence): string {
  if (presence === 'online') return colors.accent;
  if (presence === 'away') return colors.warning;
  return colors.textSubtle;
}

export function GameCompleteModal({
  visible,
  sessionId,
  currentUserId,
  partnerId,
  partnerDisplayName,
  partnerPresence,
  puzzleDateAvailable,
  messages,
  onSendMessage,
  onClose,
}: GameCompleteModalProps) {
  const { width, height } = useWindowDimensions();
  const { addBuddy, removeBuddy, currentUser, isBuddy } = useBrainBuddies();
  const [commended, setCommended] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const reportButtonRef = useRef<View>(null);

  const friendActive = isBuddy(partnerId);
  const sheetWidth = Math.min(width - space.lg * 2, 560);
  const chatHeight = Math.min(320, Math.max(220, height * 0.32));

  useEffect(() => {
    if (!visible) return;
    setCommended(false);
    setReportSubmitted(false);
  }, [visible]);

  const onToggleFriend = async () => {
    if (friendActive) {
      await removeBuddy(partnerId);
      return;
    }
    await addBuddy(partnerId);
    Alert.alert('Brain Buddy saved', `${partnerDisplayName} is now available for future duos.`);
  };

  const onToggleCommend = async () => {
    if (commended) {
      setCommended(false);
      return;
    }
    await socialService.submitPartnerRating({
      sessionId,
      raterId: currentUser.id,
      rateeId: partnerId,
      score: 5,
    });
    setCommended(true);
    Alert.alert('Commend sent', `Thanks for recognizing ${partnerDisplayName}.`);
  };

  const onPressReport = () => {
    if (reportSubmitted) {
      setReportSubmitted(false);
      return;
    }
    setReportOpen(true);
  };

  const dismiss = useCallback(() => {
    if (reportOpen) {
      setReportOpen(false);
      return;
    }
    onClose();
  }, [reportOpen, onClose]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web') return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      dismiss();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, dismiss]);

  return (
    <>
      <Modal visible={visible} animationType="fade" transparent onRequestClose={dismiss}>
        <View style={styles.backdrop}>
          <View style={[styles.sheet, { width: sheetWidth, maxHeight: height * 0.92 }]}>
            <View style={styles.profileHeader}>
              <View style={styles.profileMain}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{partnerInitials(partnerDisplayName)}</Text>
                </View>
                <View style={styles.profileMeta}>
                  <Text style={styles.profileName} numberOfLines={1}>
                    {partnerDisplayName}
                  </Text>
                  <View style={styles.presenceRow}>
                    <View
                      style={[styles.presenceDot, { backgroundColor: presenceColor(partnerPresence) }]}
                    />
                    <Text style={styles.presenceText}>{presenceLabel(partnerPresence)}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.headerActions}>
                <HeaderAction
                  icon={friendActive ? 'checkmark-circle' : 'person-add'}
                  label={friendActive ? 'Remove Brain Buddy' : 'Add as friend'}
                  onPress={() => void onToggleFriend()}
                  active={friendActive}
                  tone="accent"
                />
                <HeaderAction
                  icon={commended ? 'checkmark-circle' : 'star'}
                  label={commended ? 'Remove commend' : 'Commend partner'}
                  onPress={() => void onToggleCommend()}
                  active={commended}
                  tone="commend"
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

            <View style={styles.body}>
              <Text style={styles.heading}>You beat today&apos;s challenge!</Text>
              <Text style={styles.challengeDate}>{formatPuzzleDate(puzzleDateAvailable)}</Text>

              <View style={[styles.chatWrap, { height: chatHeight }]}>
                <ChatPanel
                  currentUserId={currentUserId}
                  partnerDisplayName={partnerDisplayName}
                  messages={messages}
                  onSendMessage={onSendMessage}
                  onProfanityBlocked={() =>
                    Alert.alert('Message blocked', 'Please keep chat respectful.')
                  }
                  compact
                  hideHeader
                  icebreakerThreshold={0}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <ReportUserModal
        visible={reportOpen}
        anchorRef={reportButtonRef}
        partnerDisplayName={partnerDisplayName}
        onClose={() => setReportOpen(false)}
        onSubmitReport={async ({ reasons, details }) => {
          const report = toSafetyReportFields(reasons, details);
          await safetyService.submitSafetyReport({
            reporterId: currentUser.id,
            reportedUserId: partnerId,
            sessionId,
            ...report,
          });
          setReportSubmitted(true);
          Alert.alert('Report submitted', 'Thanks for helping keep partner play safe.');
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(31, 27, 22, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: space.lg,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    maxWidth: '100%',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  profileMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 0,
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
  },
  body: {
    padding: space.lg,
    gap: space.sm,
    flex: 1,
    minHeight: 0,
  },
  heading: {
    fontSize: typography.size.title,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  challengeDate: {
    fontSize: typography.size.small,
    color: colors.textMuted,
    textAlign: 'center',
  },
  chatWrap: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    minHeight: 200,
  },
});
