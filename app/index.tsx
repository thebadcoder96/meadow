import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export default function Home() {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg }}>
      <Text style={{ color: theme.text, fontSize: 20 }}>meadow</Text>
      <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 6 }}>{theme.name} theme</Text>
    </View>
  );
}
