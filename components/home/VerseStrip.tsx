import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { pickVerse } from '@/lib/verses';

export function VerseStrip() {
  const { theme } = useTheme();
  const verse = pickVerse();
  return (
    <View style={{ paddingVertical: 4, paddingHorizontal: 8, marginBottom: 18 }}>
      <Text
        style={{
          textAlign: 'center',
          color: theme.textMuted,
          fontStyle: 'italic',
          fontSize: 12,
          lineHeight: 17,
        }}
      >
        {`"${verse.text}"`} · {verse.ref}
      </Text>
    </View>
  );
}
