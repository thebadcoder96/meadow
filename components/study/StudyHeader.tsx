import { View, Text, Pressable } from 'react-native';
import { Flag } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

interface Props {
  index: number;
  total: number;
  marked: boolean;
  onToggleMark: () => void;
}

export function StudyHeader({ index, total, marked, onToggleMark }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 4, marginBottom: 18 }}>
      <Text style={{ fontSize: 12, color: theme.textMuted, fontWeight: '500', letterSpacing: 0.3 }}>
        {Math.min(index + 1, total)} / {total}
      </Text>

      <View />

      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          onToggleMark();
        }}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: marked ? theme.accent : 'rgba(184,155,111,0.12)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        accessibilityLabel="Mark for review"
      >
        <Flag size={16} color={marked ? theme.bg : theme.textTertiary} fill={marked ? theme.bg : 'none'} strokeWidth={1.6} />
      </Pressable>
    </View>
  );
}
