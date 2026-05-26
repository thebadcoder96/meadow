import { View, Text, Pressable } from 'react-native';
import { Flag, X } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';
import { BotanicalProgressRail } from './BotanicalProgressRail';

interface Props {
  index: number;
  total: number;
  marked: boolean;
  onExit: () => void;
  onToggleMark: () => void;
}

export function StudyHeader({ index, total, marked, onExit, onToggleMark }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ marginBottom: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2, marginBottom: 8 }}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onExit();
          }}
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            backgroundColor: theme.surfaceElevated,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          accessibilityLabel="Exit study session"
        >
          <X size={18} color={theme.text} strokeWidth={1.8} />
        </Pressable>

        <Text style={{ color: theme.textMuted, fontSize: 13, fontWeight: '700', letterSpacing: 0.2 }}>
          {Math.min(index + 1, total)} / {total}
        </Text>

        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onToggleMark();
          }}
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            backgroundColor: marked ? theme.accent : theme.surfaceElevated,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          accessibilityLabel={marked ? 'Remove from second pass' : 'Save for second pass'}
        >
          <Flag size={17} color={marked ? theme.bg : theme.textTertiary} fill={marked ? theme.bg : 'none'} strokeWidth={1.7} />
        </Pressable>
      </View>

      <BotanicalProgressRail current={Math.min(index + 1, total)} total={total} />

      {marked && (
        <Text style={{ color: theme.accent, fontSize: 10.5, fontWeight: '700', textAlign: 'right', marginTop: 4 }}>
          Saved for second pass
        </Text>
      )}
    </View>
  );
}
