import { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useStudySession } from '@/hooks/useStudySession';
import { StudyHeader } from '@/components/study/StudyHeader';
import { RatingButtons } from '@/components/study/RatingButtons';
import { BasicCard } from '@/components/cards/BasicCard';
import { ClozeCard } from '@/components/cards/ClozeCard';
import { McqCard } from '@/components/cards/McqCard';

export default function Study() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const session = useStudySession(deckId ?? 'all');
  const [revealed, setRevealed] = useState(false);
  const [marked, setMarked] = useState(false);
  const [mcqAnswered, setMcqAnswered] = useState(false);
  const [mcqSelectedIndex, setMcqSelectedIndex] = useState<number | null>(null);

  // Reset per-card UI state when card changes
  useEffect(() => {
    setRevealed(false);
    setMarked(false);
    setMcqAnswered(false);
    setMcqSelectedIndex(null);
  }, [session.current?.id]);

  if (session.loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (session.done || !session.current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 22, color: theme.text, textAlign: 'center', marginBottom: 8 }}>Inbox zero, scholar.</Text>
          <Text style={{ fontSize: 13, color: theme.textMuted, textAlign: 'center', marginBottom: 24 }}>
            Reviewed {session.total} {session.total === 1 ? 'card' : 'cards'}.
          </Text>
          <Text onPress={() => router.back()} style={{ color: theme.accent, fontSize: 14, fontWeight: '600' }}>
            Done
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const card = session.current;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <StudyHeader index={session.index} total={session.total} marked={marked} onToggleMark={() => setMarked((m) => !m)} />

        <View style={{ flex: 1 }}>
          {card.type === 'basic' && <BasicCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
          {card.type === 'cloze' && <ClozeCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
          {card.type === 'mcq' && (
            <McqCard
              card={card}
              onAnswered={(i) => {
                setMcqAnswered(true);
                setMcqSelectedIndex(i);
              }}
            />
          )}
        </View>

        {((card.type === 'basic' && revealed) ||
          (card.type === 'cloze' && revealed) ||
          (card.type === 'mcq' && mcqAnswered)) && (
          <RatingButtons
            card={card}
            onRate={(r) =>
              session.rate(r, {
                wasMarked: marked,
                selectedIndex: card.type === 'mcq' ? mcqSelectedIndex ?? undefined : undefined,
              })
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
