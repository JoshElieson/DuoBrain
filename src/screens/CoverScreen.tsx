import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { mockDailyPuzzle } from '@/mocks/mockDailyPuzzle';
import { APP_ROUTES } from '@/navigation/routes';
import { inviteService } from '@/services/inviteService';
import { puzzleRoomService } from '@/services/puzzleRoomService';
import { shareInvite } from '@/services/shareInviteAdapter';
import { useAppSessionActions, useAppSessionState } from '@/state/appSessionContext';
import { usePuzzleRoom } from '@/state/puzzleRoomContext';
import { buildInviteUrl } from '@/utils/inviteLinks';
import { playerRoleForSession } from '@/utils/inviteJoin';

const COVER_BACKGROUND = '#F6F7F8';
const TILE_CORRECT = '#6AAA64';
const TILE_PRESENT = '#C9B458';
const TILE_EMPTY = '#FFFFFF';
const TILE_BORDER = '#D3D6DA';

const serifFamily = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});

function CoverTileGrid() {
  const tiles = [
    TILE_EMPTY,
    TILE_PRESENT,
    TILE_EMPTY,
    TILE_EMPTY,
    TILE_CORRECT,
    TILE_EMPTY,
    TILE_EMPTY,
    TILE_EMPTY,
    TILE_PRESENT,
  ];

  return (
    <View style={styles.iconGrid} accessibilityLabel="DuoBrain puzzle tiles">
      {tiles.map((fill, index) => (
        <View
          key={index}
          style={[styles.iconTile, { backgroundColor: fill, borderColor: TILE_BORDER }]}
        />
      ))}
    </View>
  );
}

function formatCoverDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function puzzleNumberForDate(date: Date): number {
  const epoch = new Date('2026-01-01T00:00:00');
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.max(1, Math.floor((date.getTime() - epoch.getTime()) / msPerDay) + 1);
}

interface CoverButtonProps {
  label: string;
  variant: 'outline' | 'filled';
  onPress: () => void;
  disabled?: boolean;
}

function CoverButton({ label, variant, onPress, disabled }: CoverButtonProps) {
  const isFilled = variant === 'filled';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.coverButton,
        isFilled ? styles.coverButtonFilled : styles.coverButtonOutline,
        pressed && !disabled && styles.coverButtonPressed,
        disabled && styles.coverButtonDisabled,
      ]}
    >
      <Text style={isFilled ? styles.coverButtonFilledText : styles.coverButtonOutlineText}>
        {label}
      </Text>
    </Pressable>
  );
}

export function CoverScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = useMemo(() => new Date(), []);
  const { currentUser, pendingInviteId } = useAppSessionState();
  const {
    setPendingInviteId,
    setActivePuzzleSession,
    setCurrentPlayerRole,
    setMatchmakingStatus,
    setActiveDailyPuzzle,
  } = useAppSessionActions();
  const { enterRoomFromSession } = usePuzzleRoom();
  const [sharing, setSharing] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [waitingForPartner, setWaitingForPartner] = useState(false);
  const navigatedForInviteRef = useRef(false);

  const footerDate = formatCoverDate(today);
  const puzzleNumber = puzzleNumberForDate(today);

  useEffect(() => {
    if (!pendingInviteId || !currentUser?.id) {
      return;
    }

    navigatedForInviteRef.current = false;

    return inviteService.subscribeToInvite(pendingInviteId, (invite) => {
      if (invite.status !== 'joined' || !invite.guestUserId || navigatedForInviteRef.current) {
        return;
      }

      navigatedForInviteRef.current = true;
      const session = inviteService.getSessionForInvite(invite);

      void (async () => {
        setActiveDailyPuzzle(mockDailyPuzzle);
        setActivePuzzleSession(session);
        setCurrentPlayerRole(playerRoleForSession(currentUser.id, session.playerAId));
        setMatchmakingStatus('matched');
        setWaitingForPartner(false);
        await enterRoomFromSession(session, currentUser.id);
        router.replace(APP_ROUTES.puzzleRoom);
      })();
    });
  }, [
    currentUser?.id,
    enterRoomFromSession,
    pendingInviteId,
    router,
    setActiveDailyPuzzle,
    setActivePuzzleSession,
    setCurrentPlayerRole,
    setMatchmakingStatus,
  ]);

  useEffect(() => {
    if (!linkCopied) {
      return;
    }
    const timer = setTimeout(() => setLinkCopied(false), 3500);
    return () => clearTimeout(timer);
  }, [linkCopied]);

  const handleShare = async () => {
    const hostId = currentUser?.id ?? 'guest-host';
    setSharing(true);

    try {
      const invite = await inviteService.createInvite(hostId, mockDailyPuzzle.id);
      setPendingInviteId(invite.inviteId);
      setWaitingForPartner(true);

      const url = buildInviteUrl(invite.inviteId);
      const { copied } = await shareInvite({
        message: "Join me on DuoBrain for today's puzzle — we'll solve it together!",
        url,
      });

      if (copied) {
        setLinkCopied(true);
      }

      const hostSession = inviteService.getSessionForInvite(invite);
      puzzleRoomService.registerSession(hostSession, hostId);
    } catch {
      setWaitingForPartner(false);
      setPendingInviteId(null);
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.main}>
        <CoverTileGrid />
        <Text style={styles.title}>DuoBrain</Text>
        <Text style={styles.tagline}>One daily puzzle. Solve it together with a partner.</Text>

        <View style={styles.actions}>
          <CoverButton
            label="Log in"
            variant="outline"
            onPress={() => router.push(APP_ROUTES.auth)}
          />
          <CoverButton
            label="Share"
            variant="outline"
            disabled={sharing}
            onPress={() => void handleShare()}
          />
          <CoverButton
            label="Play"
            variant="filled"
            onPress={() =>
              router.push({
                pathname: APP_ROUTES.matchmaking,
                params: { mode: 'random' },
              })
            }
          />
        </View>

        {linkCopied ? (
          <Text style={styles.copyConfirm} accessibilityRole="text" accessibilityLiveRegion="polite">
            Link copied
          </Text>
        ) : null}

        {waitingForPartner && pendingInviteId ? (
          <Text style={styles.pendingHint}>Waiting for your partner to open the invite link…</Text>
        ) : null}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{footerDate}</Text>
        <Text style={styles.footerText}>No. {puzzleNumber}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COVER_BACKGROUND,
    paddingHorizontal: 24,
  },
  main: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  iconGrid: {
    width: 56,
    height: 56,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 4,
  },
  iconTile: {
    width: 16,
    height: 16,
    borderRadius: 2,
    borderWidth: 1,
  },
  title: {
    fontFamily: serifFamily,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '700',
    color: '#000000',
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: serifFamily,
    fontSize: 18,
    lineHeight: 26,
    color: '#000000',
    textAlign: 'center',
    maxWidth: 320,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 8,
    maxWidth: '100%',
  },
  copyConfirm: {
    fontFamily: serifFamily,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#1A7F37',
    textAlign: 'center',
  },
  pendingHint: {
    fontFamily: serifFamily,
    fontSize: 13,
    lineHeight: 18,
    color: '#4A4A4A',
    textAlign: 'center',
    maxWidth: 300,
    paddingHorizontal: 8,
  },
  coverButton: {
    minHeight: 48,
    minWidth: 96,
    flexGrow: 1,
    flexShrink: 1,
    paddingHorizontal: 18,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverButtonOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#000000',
  },
  coverButtonFilled: {
    backgroundColor: '#000000',
    borderWidth: 1,
    borderColor: '#000000',
  },
  coverButtonPressed: {
    opacity: 0.88,
  },
  coverButtonDisabled: {
    opacity: 0.5,
  },
  coverButtonOutlineText: {
    fontFamily: serifFamily,
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  coverButtonFilledText: {
    fontFamily: serifFamily,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footer: {
    alignItems: 'center',
    gap: 4,
    paddingBottom: 12,
  },
  footerText: {
    fontFamily: serifFamily,
    fontSize: 13,
    lineHeight: 18,
    color: '#000000',
    textAlign: 'center',
  },
});
