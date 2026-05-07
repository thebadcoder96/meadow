import { View, Pressable } from 'react-native';
import { Settings, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyHref = any;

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

      <Pressable
        accessibilityLabel="Add card"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push('/card/new' as AnyHref);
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
        <Plus size={20} color={theme.bg} strokeWidth={2} />
      </Pressable>
    </View>
  );
}
