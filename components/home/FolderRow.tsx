import { View, Text, Pressable } from 'react-native';
import { ChevronRight, MoreHorizontal, Folder } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import * as Haptics from 'expo-haptics';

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

function hexToTint(hex: string, alpha: number) {
  const value = hex.replace('#', '');
  if (value.length !== 6) return `rgba(85, 120, 93, ${alpha})`;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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
        gap: 12,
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
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 14,
          backgroundColor: hexToTint(color, 0.18),
          borderWidth: 1,
          borderColor: hexToTint(color, 0.38),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Folder size={20} color={color} strokeWidth={1.8} fill={hexToTint(color, 0.34)} />
      </View>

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
