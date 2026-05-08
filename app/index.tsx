import { useCallback, useState } from 'react';
import { View, ScrollView, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { Header } from '@/components/home/Header';
import { VerseStrip } from '@/components/home/VerseStrip';
import { DeckRow } from '@/components/home/DeckRow';
import { GardenCard } from '@/components/home/GardenCard';
import { listDecks } from '@/db/queries';
import { AnyHref } from '@/lib/router';

interface HomeDeck {
  id: string;
  name: string;
  emoji: string | null;
  dueCount: number;
  newCount: number;
}

export default function Home() {
  const { theme } = useTheme();
  const router = useRouter();
  const [decks, setDecks] = useState<HomeDeck[]>([]);

  const refresh = useCallback(async () => {
    const rows = await listDecks();
    setDecks(rows.map((r) => ({ id: r.id, name: r.name, emoji: r.emoji ?? null, dueCount: r.dueCount, newCount: r.newCount })));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const totalDue = decks.reduce((s, d) => s + d.dueCount + d.newCount, 0);
  const estimatedMinutes = Math.max(1, Math.round(totalDue * 0.5)); // ~30s per card heuristic

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <Header />
        <VerseStrip />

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
          Your decks
        </Text>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }}>
          {decks.length === 0 ? (
            <View style={{ paddingVertical: 24, alignItems: 'center' }}>
              <Text style={{ color: theme.textMuted, fontStyle: 'italic', textAlign: 'center', marginBottom: 16 }}>
                No decks yet.
              </Text>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/deck/new' as AnyHref);
                }}
                style={{
                  backgroundColor: theme.accent,
                  paddingVertical: 12,
                  paddingHorizontal: 22,
                  borderRadius: 12,
                }}
              >
                <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>Create your first deck</Text>
              </Pressable>
            </View>
          ) : (
            decks.map((d) => <DeckRow key={d.id} {...d} />)
          )}
        </ScrollView>

        <GardenCard totalDue={totalDue} estimatedMinutes={estimatedMinutes} overdueFromYesterday={0} />
      </View>
    </SafeAreaView>
  );
}
