import { useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { ChevronRight, ChevronDown } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { listDecks } from '@/db/queries';
import * as Haptics from 'expo-haptics';
import { AnyHref } from '@/lib/router';

interface Deck {
  id: string;
  name: string;
  emoji: string | null;
}

interface Props {
  selectedId: string | null;
  onSelect: (deck: Deck) => void;
}

export function DeckPicker({ selectedId, onSelect }: Props) {
  const { theme } = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selected, setSelected] = useState<Deck | null>(null);

  const refresh = useCallback(async () => {
    const rows = await listDecks();
    const mapped = rows.map((r) => ({ id: r.id, name: r.name, emoji: r.emoji }));
    setDecks(mapped);
    if (selectedId) {
      const found = mapped.find((d) => d.id === selectedId);
      if (found) setSelected(found);
    } else if (mapped[0]) {
      setSelected(mapped[0]);
      onSelect(mapped[0]);
    }
  }, [selectedId, onSelect]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggle = () => {
    Haptics.selectionAsync();
    if (!open) refresh();
    setOpen((o) => !o);
  };

  return (
    <View style={{ marginBottom: 14 }}>
      <Pressable
        onPress={toggle}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: theme.bg,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 10,
          paddingVertical: 9,
          paddingHorizontal: 13,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginRight: 6 }}>
            Deck
          </Text>
          <Text style={{ fontSize: 13.5, color: theme.text }}>
            {selected ? `${selected.emoji ? selected.emoji + ' ' : ''}${selected.name}` : 'Pick a deck'}
          </Text>
        </View>
        {open ? <ChevronDown size={14} color={theme.textTertiary} /> : <ChevronRight size={14} color={theme.textTertiary} />}
      </Pressable>

      {open && (
        <ScrollView style={{ marginTop: 6, maxHeight: 160 }} keyboardShouldPersistTaps="handled">
          {decks.map((d) => (
            <Pressable
              key={d.id}
              onPress={() => {
                Haptics.selectionAsync();
                setSelected(d);
                onSelect(d);
                setOpen(false);
              }}
              style={{
                paddingVertical: 9,
                paddingHorizontal: 13,
                backgroundColor: d.id === selected?.id ? theme.accentSoft : theme.bg,
                borderRadius: 8,
                marginBottom: 4,
              }}
            >
              <Text style={{ fontSize: 13.5, color: theme.text }}>
                {d.emoji ? `${d.emoji} ` : ''}
                {d.name}
              </Text>
            </Pressable>
          ))}
          {decks.length === 0 && (
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setOpen(false);
                router.push('/deck/new' as AnyHref);
              }}
              style={{ padding: 10 }}
            >
              <Text style={{ fontSize: 13, color: theme.accent, fontWeight: '500' }}>+ Create new deck</Text>
            </Pressable>
          )}
        </ScrollView>
      )}
    </View>
  );
}
