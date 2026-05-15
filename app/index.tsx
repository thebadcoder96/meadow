import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { FileUp, Plus } from 'lucide-react-native';
import DraggableFlatList, { ScaleDecorator, type RenderItemParams } from 'react-native-draggable-flatlist';
import { useTheme } from '@/hooks/useTheme';
import { Header } from '@/components/home/Header';
import { VerseStrip } from '@/components/home/VerseStrip';
import { DeckRow } from '@/components/home/DeckRow';
import { GardenCard, type TodayDeck } from '@/components/home/GardenCard';
import { BotanicalMotif } from '@/components/home/BotanicalMotif';
import { listDecks, reorderDecks } from '@/db/queries';
import { AnyHref } from '@/lib/router';
import { useSettings } from '@/store/settings';

interface HomeDeck {
  id: string;
  name: string;
  emoji: string | null;
  color: string;
  dueCount: number;
  newCount: number;
  lastReviewedAt: number | null;
}

function startOfTodayMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export default function Home() {
  const { theme } = useTheme();
  const router = useRouter();
  const showEncouragement = useSettings((s) => s.showEncouragement);
  const [decks, setDecks] = useState<HomeDeck[]>([]);

  const refresh = useCallback(async () => {
    const rows = await listDecks();
    setDecks(
      rows.map((r) => ({
        id: r.id,
        name: r.name,
        emoji: r.emoji ?? null,
        color: r.color,
        dueCount: Number(r.dueCount ?? 0),
        newCount: Number(r.newCount ?? 0),
        lastReviewedAt: r.lastReviewedAt,
      })),
    );
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const totalDue = decks.reduce((s, d) => s + d.dueCount + d.newCount, 0);
  const totalNew = decks.reduce((s, d) => s + d.newCount, 0);
  const totalReview = decks.reduce((s, d) => s + d.dueCount, 0);
  const estimatedMinutes = totalDue > 0 ? Math.max(1, Math.round(totalDue * 0.5)) : 0;

  const todayDecks = useMemo<TodayDeck[]>(() => {
    const todayStart = startOfTodayMs();
    const decksWithWork = decks.filter((d) => d.dueCount + d.newCount > 0);
    const decorated = decksWithWork.map((d) => ({
      deck: d,
      inProgress: d.lastReviewedAt != null && d.lastReviewedAt >= todayStart,
    }));
    decorated.sort((a, b) => {
      if (a.inProgress !== b.inProgress) return a.inProgress ? -1 : 1;
      if (a.inProgress && b.inProgress) {
        return (b.deck.lastReviewedAt ?? 0) - (a.deck.lastReviewedAt ?? 0);
      }
      return 0;
    });
    return decorated.map(({ deck, inProgress }) => ({
      id: deck.id,
      name: deck.name,
      emoji: deck.emoji,
      color: deck.color,
      dueCount: deck.dueCount,
      newCount: deck.newCount,
      inProgress,
    }));
  }, [decks]);

  const openNewDeck = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/deck/new' as AnyHref);
  };

  const openImport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/import' as AnyHref);
  };

  const onDragEnd = async ({ data }: { data: HomeDeck[] }) => {
    setDecks(data);
    await reorderDecks(data.map((d) => d.id));
  };

  const renderDeckItem = ({ item, drag, isActive }: RenderItemParams<HomeDeck>) => (
    <ScaleDecorator>
      <DeckRow
        id={item.id}
        name={item.name}
        emoji={item.emoji}
        color={item.color}
        dueCount={item.dueCount}
        newCount={item.newCount}
        onLongPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          drag();
        }}
        isDragActive={isActive}
      />
    </ScaleDecorator>
  );

  const renderHeader = () => (
    <>
      <GardenCard
        totalDue={totalDue}
        newCount={totalNew}
        reviewCount={totalReview}
        estimatedMinutes={estimatedMinutes}
        todayDecks={todayDecks}
        deckCount={decks.length}
      />

      {showEncouragement && <VerseStrip />}

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 4,
          marginBottom: 2,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            textTransform: 'uppercase',
            letterSpacing: 1.3,
            color: theme.textMuted,
            fontWeight: '700',
          }}
        >
          Decks
        </Text>
        {decks.length > 0 && (
          <Pressable
            onPress={openNewDeck}
            accessibilityLabel="Create deck"
            style={{
              backgroundColor: theme.accentSoft,
              minHeight: 38,
              borderRadius: 13,
              paddingHorizontal: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <Plus size={13} color={theme.accent} strokeWidth={2.2} />
            <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>New deck</Text>
          </Pressable>
        )}
      </View>
    </>
  );

  const renderEmpty = () => (
    <View style={{ paddingVertical: 28, alignItems: 'center' }}>
      <BotanicalMotif kind="sunflower" size={86} opacity={0.95} />
      <Text
        style={{
          color: theme.text,
          fontFamily: theme.fonts.serifSemiBold,
          fontSize: 24,
          textAlign: 'center',
          marginTop: 2,
          marginBottom: 6,
        }}
      >
        Start with one deck.
      </Text>
      <Text
        style={{
          color: theme.textMuted,
          textAlign: 'center',
          marginBottom: 18,
          lineHeight: 21,
          maxWidth: 292,
          fontSize: 13.5,
        }}
      >
        Make a class deck, then add a few NBME-style questions and test the full loop.
      </Text>
      <Pressable
        onPress={openNewDeck}
        style={{
          backgroundColor: theme.accent,
          paddingVertical: 12,
          paddingHorizontal: 22,
          borderRadius: 14,
          marginBottom: 10,
        }}
      >
        <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Create your first deck</Text>
      </Pressable>
      <Pressable
        onPress={openImport}
        style={{
          backgroundColor: theme.accentSoft,
          paddingVertical: 11,
          paddingHorizontal: 18,
          borderRadius: 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 7,
        }}
      >
        <FileUp size={15} color={theme.accent} strokeWidth={2} />
        <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 14 }}>Import from Claude</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 18 }}>
        <Header />
        <DraggableFlatList
          data={decks}
          keyExtractor={(item) => item.id}
          renderItem={renderDeckItem}
          onDragEnd={onDragEnd}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={{ paddingBottom: 42 }}
          showsVerticalScrollIndicator={false}
          activationDistance={12}
        />
      </View>
    </SafeAreaView>
  );
}
