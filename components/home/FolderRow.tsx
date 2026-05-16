import { View, Text, Pressable } from 'react-native';
import { ChevronRight, MoreHorizontal } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import * as Haptics from 'expo-haptics';
import { FolderShape } from '@/components/library/FolderShape';

interface Props {
  id: string;
  name: string;
  color: string;
  childCount: number;
  dueCount: number;
  onLongPress?: () => void;
  isDragActive?: boolean;
  onOverflow?: () => void;
}

export function FolderRow({ id, name, color, childCount, dueCount, onLongPress, isDragActive, onOverflow }: Props) {
  const { theme } = useTheme();
  const router = useRouter();
  const status = childCount === 0
    ? 'empty'
    : `${childCount} ${childCount === 1 ? 'item' : 'items'}${dueCount > 0 ? ` · ${dueCount} due` : ''}`;

  return (
    <Pressable
      onPress={() => {
        if (isDragActive) return;
        Haptics.selectionAsync();
        router.push(`/folder/${id}` as AnyHref);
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
      <FolderShape color={color} size={40} />

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontFamily: theme.fonts.serifMedium, fontSize: 18, color: theme.text }} numberOfLines={1}>
          {name}
        </Text>
        <Text style={{ fontSize: 12.5, color: theme.textMuted, marginTop: 3 }}>{status}</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {onOverflow && (
          <Pressable
            onPress={onOverflow}
            hitSlop={10}
            style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}
          >
            <MoreHorizontal size={18} color={theme.textTertiary} />
          </Pressable>
        )}
        <ChevronRight size={15} color={theme.textTertiary} strokeWidth={1.8} />
      </View>
    </Pressable>
  );
}
