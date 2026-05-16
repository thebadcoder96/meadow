import { View, Text, Pressable } from 'react-native';
import { ChevronRight, MoreHorizontal } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import * as Haptics from 'expo-haptics';
import { DeckShape } from '@/components/library/DeckShape';

interface Props {
  id: string;
  name: string;
  emoji?: string | null;
  color: string;
  dueCount: number;
  newCount: number;
  onLongPress?: () => void;
  isDragActive?: boolean;
  onOverflow?: () => void;
}

export function DeckRow({ id, name, emoji, color, dueCount, newCount, onLongPress, isDragActive, onOverflow }: Props) {
  const { theme } = useTheme();
  const router = useRouter();
  const total = dueCount + newCount;
  const status = total > 0 ? `${newCount} new  /  ${dueCount} review` : 'all caught up';

  return (
    <Pressable
      onPress={() => {
        if (isDragActive) return;
        Haptics.selectionAsync();
        router.push(`/deck/${id}` as AnyHref);
      }}
      onLongPress={onLongPress}
      delayLongPress={260}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 13,
        paddingHorizontal: isDragActive ? 12 : 0,
        borderBottomWidth: isDragActive ? 0 : 1,
        borderBottomColor: theme.border,
        backgroundColor: isDragActive ? theme.surface : 'transparent',
        borderRadius: isDragActive ? 14 : 0,
        borderWidth: isDragActive ? 1 : 0,
        borderColor: isDragActive ? theme.border : 'transparent',
        shadowColor: isDragActive ? '#000' : 'transparent',
        shadowOpacity: isDragActive ? 0.12 : 0,
        shadowRadius: isDragActive ? 12 : 0,
        shadowOffset: { width: 0, height: 4 },
        elevation: isDragActive ? 6 : 0,
      }}
    >
      <DeckShape color={color} emoji={emoji} size={32} />

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontFamily: theme.fonts.serifMedium, fontSize: 18, color: theme.text }} numberOfLines={1}>
          {name}
        </Text>
        <Text style={{ fontSize: 12.5, color: theme.textMuted, marginTop: 3 }}>{status}</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <View
            style={{
              minWidth: 52,
              backgroundColor: total > 0 ? theme.lavenderSoft : theme.surfaceElevated,
              borderRadius: 999,
              paddingVertical: 5,
              paddingHorizontal: 10,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 12, color: total > 0 ? theme.lavender : theme.textMuted, fontWeight: '700' }}>
              {total}
            </Text>
          </View>
          <ChevronRight size={15} color={theme.textTertiary} strokeWidth={1.8} />
        </View>
        {onOverflow && (
          <Pressable
            onPress={onOverflow}
            hitSlop={10}
            style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}
          >
            <MoreHorizontal size={18} color={theme.textTertiary} />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}
