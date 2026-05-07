import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyHref = any;

interface Props {
  id: string;
  name: string;
  emoji?: string | null;
  dueCount: number;
  newCount: number;
}

export function DeckRow({ id, name, emoji, dueCount, newCount }: Props) {
  const { theme } = useTheme();
  const router = useRouter();

  const subParts: string[] = [];
  if (newCount > 0) subParts.push(`${newCount} new`);
  if (dueCount === 0 && newCount === 0) subParts.push('all caught up');

  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        router.push(`/deck/${id}` as AnyHref);
      }}
      style={{
        backgroundColor: theme.surface,
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ fontSize: 14.5, fontWeight: '500', color: theme.text }}>
          {emoji ? `${emoji} ` : ''}
          {name}
        </Text>
        <Text style={{ fontSize: 11.5, color: theme.textMuted }}>{dueCount} due</Text>
      </View>
      {subParts.length > 0 && (
        <Text style={{ fontSize: 11.5, color: theme.textTertiary, marginTop: 4 }}>{subParts.join(' · ')}</Text>
      )}
    </Pressable>
  );
}
