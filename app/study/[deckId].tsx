import { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useStudySession } from '@/hooks/useStudySession';
import { StudyHeader } from '@/components/study/StudyHeader';
import { RatingButtons } from '@/components/study/RatingButtons';
import { SessionSummary } from '@/components/study/SessionSummary';
import { BasicCard } from '@/components/cards/BasicCard';
import { ClozeCard } from '@/components/cards/ClozeCard';
import { McqCard } from '@/components/cards/McqCard';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import { Rating } from '@/lib/fsrs';

export default function Study() {
  const { deckId, mode } = useLocalSearchParams<{ deckId: string; mode?: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const sessionMode = mode === 'practice' ? 'practice' : 'due';
  const session = useStudySession(deckId ?? 'all', sessionMode);
  const [revealedCardId, setRevealedCardId] = useState<string | null>(null);
  const [marked, setMarked] = useState(false);
  const [mcqAnsweredCardId, setMcqAnsweredCardId] = useState<string | null>(null);
  const [mcqSelectedIndex, setMcqSelectedIndex] = useState<number | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const currentCardId = session.current?.id;
  const currentMarkedForReview = session.current?.markedForReview;

  const confirmExit = () => setLeaveOpen(true);

  useEffect(() => {
    setRevealedCardId(null);
    setMarked(currentMarkedForReview ?? false);
    setMcqAnsweredCardId(null);
    setMcqSelectedIndex(null);
  }, [currentCardId, currentMarkedForReview]);

  if (session.loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (session.reviewDone) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 22, color: theme.text, textAlign: 'center', marginBottom: 8 }}>Second pass complete</Text>
          <Text style={{ fontSize: 13, color: theme.textMuted, textAlign: 'center', marginBottom: 24 }}>
            Reviewed {session.total} focused {session.total === 1 ? 'card' : 'cards'}.
          </Text>
          <View style={{ gap: 10, width: '100%' }}>
            <Pressable
              onPress={session.finishReviewQueue}
              style={{ backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
            >
              <Text style={{ color: theme.text, fontSize: 14, fontWeight: '700' }}>Back to summary</Text>
            </Pressable>
            <Pressable
              onPress={() => router.back()}
              style={{ backgroundColor: theme.accent, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
            >
              <Text style={{ color: theme.bg, fontSize: 14, fontWeight: '700' }}>Done</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (session.sessionDone || !session.current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <SessionSummary
          total={session.originalTotal}
          missed={session.missed}
          marked={session.marked}
          onReviewMissed={() => session.startReviewQueue('missed')}
          onReviewMarked={() => session.startReviewQueue('marked')}
          onDone={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const card = session.current;
  const revealed = revealedCardId === card.id;
  const mcqAnswered = mcqAnsweredCardId === card.id;
  const canAdvance =
    (card.type === 'basic' && revealed) || (card.type === 'cloze' && revealed) || (card.type === 'mcq' && mcqAnswered);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <StudyHeader
          index={session.index}
          total={session.total}
          marked={marked}
          onExit={confirmExit}
          onToggleMark={() => setMarked((m) => !m)}
        />
        {session.reviewing && (
          <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '600', marginTop: -12, marginBottom: 12 }}>
            Focused review
          </Text>
        )}

        <View style={{ flex: 1 }}>
          {card.type === 'basic' && (
            <BasicCard
              key={card.id}
              card={card}
              revealed={revealed}
              stampIndex={session.index}
              stampSequenceSeed={deckId ?? 'all'}
              onReveal={() => setRevealedCardId(card.id)}
            />
          )}
          {card.type === 'cloze' && (
            <ClozeCard
              key={card.id}
              card={card}
              revealed={revealed}
              stampIndex={session.index}
              stampSequenceSeed={deckId ?? 'all'}
              onReveal={() => setRevealedCardId(card.id)}
            />
          )}
          {card.type === 'mcq' && (
            <McqCard
              key={card.id}
              card={card}
              onAnswered={(i) => {
                setMcqAnsweredCardId(card.id);
                setMcqSelectedIndex(i);
              }}
            />
          )}
        </View>

        {canAdvance &&
          (session.reviewing ? (
            <Pressable
              onPress={() => session.rate(Rating.Good)}
              style={{ backgroundColor: theme.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center' }}
            >
              <Text style={{ color: theme.bg, fontSize: 14, fontWeight: '700' }}>Next review card</Text>
            </Pressable>
          ) : (
            <RatingButtons
              card={card}
              onRate={(r) =>
                session.rate(r, {
                  wasMarked: marked,
                  selectedIndex: card.type === 'mcq' ? mcqSelectedIndex ?? undefined : undefined,
                })
              }
            />
          ))}
      </View>
      <ConfirmModal
        visible={leaveOpen}
        title="Leave study session?"
        body="Your completed reviews are saved. Unfinished cards stay due."
        motif="leavingPetal"
        circleTone="destructive"
        cornerMotif="cornerVineA"
        buttons={[
          { label: 'Keep studying', variant: 'cancel', onPress: () => setLeaveOpen(false) },
          {
            label: 'Leave',
            variant: 'destructive',
            onPress: () => {
              setLeaveOpen(false);
              router.back();
            },
          },
        ]}
        onDismiss={() => setLeaveOpen(false)}
      />
    </SafeAreaView>
  );
}
