import { useCallback, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { getDeck, listCardsInDeck, getStuckCards } from '@/db/queries';
import type { Deck, Card } from '@/db/schema';
import * as Haptics from 'expo-haptics';
import type { AnyHref } from '@/lib/router';
import { StuckStrip } from '@/components/deck/StuckStrip';

export default function DeckDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [stuck, setStuck] = useState<Card[]>([]);

  const refresh = useCallback(async () => {
    if (!id) return;
    const d = await getDeck(id);
    setDeck(d ?? null);
    setCards(d ? await listCardsInDeck(id) : []);
    setStuck(d ? await getStuckCards(id) : []);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (!deck) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const dueNow = cards.filter((c) => c.due <= Date.now() && c.state !== 0).length;
  const newCards = cards.filter((c) => c.state === 0).length;
  const byType = {
    basic: cards.filter((c) => c.type === 'basic').length,
    cloze: cards.filter((c) => c.type === 'cloze').length,
    mcq: cards.filter((c) => c.type === 'mcq').length,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <Pressable onPress={() => router.back()} style={{ marginBottom: 12, marginTop: 4 }} accessibilityLabel="Back">
          <ChevronLeft color={theme.text} size={28} />
        </Pressable>

        <Text style={{ fontSize: 28, color: theme.text, marginBottom: 4 }}>
          {deck.emoji ? `${deck.emoji} ` : ''}
          {deck.name}
        </Text>
        <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 16 }}>
          {cards.length} cards · {byType.mcq} MCQ · {byType.cloze} cloze · {byType.basic} basic
        </Text>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push(`/study/${id}` as AnyHref);
          }}
          disabled={dueNow === 0 && newCards === 0}
          style={{
            backgroundColor: theme.accent,
            paddingVertical: 12,
            borderRadius: 12,
            alignItems: 'center',
            marginBottom: 18,
            opacity: dueNow === 0 && newCards === 0 ? 0.5 : 1,
          }}
          accessibilityLabel="Study this deck"
        >
          <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>
            Study {dueNow > 0 ? `${dueNow} due` : `${newCards} new`}
          </Text>
        </Pressable>

        <StuckStrip cards={stuck} />

        <Text
          style={{
            fontSize: 10,
            textTransform: 'uppercase',
            letterSpacing: 1.4,
            color: theme.textMuted,
            marginBottom: 10,
            fontWeight: '600',
          }}
        >
          All cards
        </Text>

        <ScrollView style={{ flex: 1 }}>
          {cards.length === 0 ? (
            <Text style={{ color: theme.textMuted, fontStyle: 'italic', textAlign: 'center', paddingVertical: 24 }}>
              No cards yet. Tap + to add one.
            </Text>
          ) : (
            cards.map((c) => (
              <View
                key={c.id}
                style={{
                  backgroundColor: theme.surface,
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 6,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
              >
                <Text style={{ fontSize: 9.5, fontWeight: '700', letterSpacing: 0.5, color: theme.accent, textTransform: 'uppercase', marginBottom: 4 }}>
                  {c.type}
                </Text>
                <Text style={{ fontSize: 13, color: theme.text }} numberOfLines={2}>
                  {c.type === 'basic' ? c.front : c.type === 'cloze' ? c.clozeText : c.stem}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
