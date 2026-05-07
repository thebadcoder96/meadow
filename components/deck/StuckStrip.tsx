import { View, Text, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import type { Card } from '@/db/schema';

interface Props {
  cards: Card[];
}

export function StuckStrip({ cards }: Props) {
  const { theme } = useTheme();
  if (cards.length === 0) return null;
  return (
    <View style={{ marginBottom: 18 }}>
      <Text
        style={{
          fontSize: 10,
          textTransform: 'uppercase',
          letterSpacing: 1.4,
          color: theme.textMuted,
          marginBottom: 8,
          fontWeight: '600',
        }}
      >
        Cards you keep missing
      </Text>
      {cards.map((c) => (
        <Pressable
          key={c.id}
          style={{
            backgroundColor: theme.surface,
            borderRadius: 10,
            padding: 11,
            marginBottom: 6,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
            <Text style={{ fontSize: 9.5, fontWeight: '700', letterSpacing: 0.5, color: theme.accent, textTransform: 'uppercase' }}>
              {c.type}
            </Text>
            <Text style={{ fontSize: 10.5, color: theme.textTertiary }}>
              {c.lapses} {c.lapses === 1 ? 'lapse' : 'lapses'}
            </Text>
          </View>
          <Text style={{ fontSize: 13, color: theme.text }} numberOfLines={2}>
            {c.type === 'basic' ? c.front : c.type === 'cloze' ? c.clozeText : c.stem}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
