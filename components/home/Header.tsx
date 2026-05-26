import { View, Pressable, Text } from 'react-native';
import { FileUp, Settings } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { AnyHref } from '@/lib/router';
import * as Haptics from 'expo-haptics';

export function Header() {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, paddingVertical: 6 }}>
      <Pressable
        accessibilityLabel="Settings"
        onPress={() => {
          Haptics.selectionAsync();
          router.push('/settings' as AnyHref);
        }}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: theme.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Settings size={20} color={theme.text} strokeWidth={1.6} />
      </Pressable>

      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 23, color: theme.text }}>meadow</Text>
        <Text style={{ fontSize: 11, color: theme.textMuted, marginTop: 1 }}>daily review</Text>
      </View>

      <Pressable
        accessibilityLabel="Import deck"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push('/import' as AnyHref);
        }}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: theme.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <FileUp size={19} color={theme.bg} strokeWidth={2} />
      </Pressable>
    </View>
  );
}
