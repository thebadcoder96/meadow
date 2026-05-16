import { useCallback, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { ChevronLeft, Plus, Trash2 } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { deleteDeck, getDeck, listCardsInDeck, getStuckCards } from '@/db/queries';
import type { Deck, Card } from '@/db/schema';
import * as Haptics from 'expo-haptics';
import type { AnyHref } from '@/lib/router';
import { StuckStrip } from '@/components/deck/StuckStrip';
import { DeckIcon } from '@/components/DeckIcon';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import { cardPreviewText } from '@/lib/cardText';

export default function DeckDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [stuck, setStuck] = useState<Card[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);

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

  const confirmDelete = () => {
    if (!deck || !id) return;
    setDeleteOpen(true);
  };

  const performDelete = async () => {
    if (!id) return;
    setDeleteOpen(false);
    await deleteDeck(id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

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
  const scheduledNow = dueNow + newCards;
  const byType = {
    basic: cards.filter((c) => c.type === 'basic').length,
    cloze: cards.filter((c) => c.type === 'cloze').length,
    mcq: cards.filter((c) => c.type === 'mcq').length,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 4 }}>
          <Pressable onPress={() => router.back()} accessibilityLabel="Back">
            <ChevronLeft color={theme.text} size={28} />
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 9 }}>
            <Pressable
              onPress={confirmDelete}
              accessibilityLabel="Delete deck"
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: theme.errorSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Trash2 size={18} color={theme.error} strokeWidth={1.9} />
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({ pathname: '/card/new', params: { deckId: id } } as AnyHref);
              }}
              accessibilityLabel="Add card to this deck"
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: theme.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Plus size={20} color={theme.bg} strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: deck.color, alignItems: 'center', justifyContent: 'center' }}>
            <DeckIcon name={deck.emoji} color={theme.bg} size={20} />
          </View>
          <Text style={{ flex: 1, fontSize: 28, color: theme.text }} numberOfLines={2}>
            {deck.name}
          </Text>
        </View>
        <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 16 }}>
          {cards.length} cards - {byType.mcq} MCQ - {byType.cloze} cloze - {byType.basic} basic
        </Text>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push(
              scheduledNow > 0
                ? (`/study/${id}` as AnyHref)
                : ({ pathname: '/study/[deckId]', params: { deckId: id, mode: 'practice' } } as AnyHref),
            );
          }}
          disabled={cards.length === 0}
          style={{
            backgroundColor: theme.accent,
            paddingVertical: 12,
            borderRadius: 12,
            alignItems: 'center',
            marginBottom: 18,
            opacity: cards.length === 0 ? 0.5 : 1,
          }}
          accessibilityLabel="Study this deck"
        >
          <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>
            {scheduledNow > 0
              ? `Study ${scheduledNow} due`
              : cards.length > 0
                ? `Practice all ${cards.length}`
                : 'Add cards to study'}
          </Text>
        </Pressable>

        {scheduledNow > 0 && cards.length > scheduledNow && (
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              router.push({ pathname: '/study/[deckId]', params: { deckId: id, mode: 'practice' } } as AnyHref);
            }}
            style={{
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.surface,
              paddingVertical: 11,
              borderRadius: 12,
              alignItems: 'center',
              marginTop: -8,
              marginBottom: 18,
            }}
            accessibilityLabel="Practice all cards in this deck"
          >
            <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>
              Practice all {cards.length}
            </Text>
          </Pressable>
        )}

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

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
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
                <Text style={{ fontSize: 13, color: theme.text, lineHeight: 18 }} numberOfLines={2}>
                  {cardPreviewText(c.type === 'basic' ? c.front : c.type === 'cloze' ? c.clozeText : c.stem)}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
      <ConfirmModal
        visible={deleteOpen}
        title={`Delete "${deck.name}"?`}
        body={`All ${cards.length} cards and review history will be removed. This can't be undone.`}
        motif="fallingLeaves"
        circleTone="sage"
        layout="stacked"
        cornerMotif="cornerFern"
        buttons={[
          { label: 'Keep deck', variant: 'cancel', onPress: () => setDeleteOpen(false) },
          { label: 'Delete deck', variant: 'destructive', onPress: performDelete },
        ]}
        onDismiss={() => setDeleteOpen(false)}
      />
    </SafeAreaView>
  );
}
