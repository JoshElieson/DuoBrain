import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatPanel } from '@/features/chat';
import { ReportUserModal, SafetyExplainer } from '@/features/safety';
import { usePuzzleRoom } from '@/state/puzzleRoomContext';
import { colors, hitMin, radii, space, type } from '@/theme/tokens';

export function PuzzleRoomScreen() {
  const router = useRouter();
  const {
    loading,
    session,
    currentUserId,
    partnerDisplayName,
    partnerPresence,
    puzzleTitle,
    sharedPrompt,
    privateClues,
    messages,
    activeHint,
    submission,
    refreshRoom,
    sendMessage,
    consumeHint,
    submitAnswer,
  } = usePuzzleRoom();

  const [answer, setAnswer] = useState('');
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    if (!session && !loading) {
      void refreshRoom();
    }
  }, [loading, refreshRoom, session]);

  const partnerStatus = useMemo(
    () => (partnerPresence === 'online' ? 'Online' : partnerPresence === 'away' ? 'Away' : 'Disconnected'),
    [partnerPresence],
  );

  const onSubmitAnswer = async () => {
    const isCorrect = await submitAnswer(answer);
    if (isCorrect) {
      setTimeout(() => router.push('/results'), 500);
    }
  };

  if (!session || !currentUserId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingCard}>
          <Text style={styles.metaText}>{loading ? 'Loading room...' : 'Preparing room...'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.topCard}>
          <Text style={styles.title}>{puzzleTitle}</Text>
          <Text style={styles.metaText}>
            {partnerDisplayName}: {partnerStatus} - Session: {session.status}
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Shared Objective</Text>
          <Text style={styles.objectiveText}>{sharedPrompt}</Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Your Private Clues</Text>
          {privateClues.map((clue, index) => (
            <Text key={`clue-${index}`} style={styles.clueText}>
              {index + 1}. {clue}
            </Text>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Answer</Text>
          <TextInput
            value={answer}
            onChangeText={setAnswer}
            placeholder="Enter your shared answer"
            placeholderTextColor={colors.textSubtle}
            style={styles.answerInput}
            autoCapitalize="none"
            autoCorrect={false}
            editable={submission.state !== 'pending'}
          />
          <View style={styles.actionsRow}>
            <Pressable style={styles.secondaryButton} onPress={() => void consumeHint()}>
              <Text style={styles.secondaryButtonText}>Hint</Text>
            </Pressable>
            <Pressable style={styles.primaryButton} onPress={() => void onSubmitAnswer()}>
              <Text style={styles.primaryButtonText}>
                {submission.state === 'pending' ? 'Submitting...' : 'Submit'}
              </Text>
            </Pressable>
          </View>
          {activeHint ? <Text style={styles.hintText}>Hint: {activeHint.text}</Text> : null}
          {submission.state !== 'idle' ? <Text style={styles.resultText}>{submission.message}</Text> : null}
        </View>

        <SafetyExplainer compact />

        <View style={styles.chatCard}>
          <ChatPanel
            currentUserId={currentUserId}
            partnerDisplayName={partnerDisplayName}
            messages={messages}
            onSendMessage={(body) => void sendMessage(body)}
            onPressReport={() => setReportOpen(true)}
            onProfanityBlocked={() =>
              Alert.alert('Message blocked', 'Please keep chat respectful and puzzle-focused.')
            }
          />
        </View>
      </ScrollView>

      <ReportUserModal
        visible={reportOpen}
        partnerDisplayName={partnerDisplayName}
        onClose={() => setReportOpen(false)}
        onSubmitReport={({ reason }) => Alert.alert('Report captured locally', `Reason: ${reason}`)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  scroll: { flex: 1 },
  contentContainer: { padding: space.md, paddingBottom: space.xl, gap: space.md },
  loadingCard: {
    margin: space.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
  },
  topCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.xs,
  },
  title: { fontSize: type.title, color: colors.text, fontWeight: '700' },
  metaText: { color: colors.textSecondary, fontSize: type.caption, fontWeight: '500' },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.sm,
  },
  sectionTitle: { color: colors.text, fontSize: type.subtitle, fontWeight: '700' },
  objectiveText: { color: colors.textSecondary, fontSize: type.body, lineHeight: 22 },
  clueText: { color: colors.text, fontSize: type.body, lineHeight: 21 },
  answerInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    minHeight: 46,
    paddingHorizontal: space.sm,
    fontSize: type.body,
    color: colors.text,
    backgroundColor: '#fff',
  },
  actionsRow: { flexDirection: 'row', gap: space.sm },
  secondaryButton: {
    flex: 1,
    minHeight: hitMin,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  secondaryButtonText: { color: colors.text, fontSize: type.body, fontWeight: '600' },
  primaryButton: {
    flex: 2,
    minHeight: hitMin,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: space.sm,
  },
  primaryButtonText: { color: '#fff', fontSize: type.body, fontWeight: '700' },
  hintText: { color: colors.textSecondary, fontSize: type.caption, lineHeight: 18 },
  resultText: { color: colors.textSecondary, fontSize: type.caption, lineHeight: 18 },
  chatCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    minHeight: 340,
    backgroundColor: colors.surface,
  },
});

export default PuzzleRoomScreen;
