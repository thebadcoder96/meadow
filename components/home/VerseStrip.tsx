import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { pickEncouragement } from '@/lib/verses';
import { BotanicalMotif, type BotanicalMotifKind } from './BotanicalMotif';

const verseSprigs: BotanicalMotifKind[] = ['verseOlive', 'verseTwoLeaf', 'verseVine'];

export function VerseStrip() {
  const { theme } = useTheme();
  const [offset, setOffset] = useState(0);
  const today = new Date();
  const item = pickEncouragement(today, offset);
  const dayIndex = Math.floor(today.getTime() / 86400000);
  const sprig = verseSprigs[Math.abs(dayIndex + offset) % verseSprigs.length]!;

  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        setOffset((n) => n + 1);
      }}
      style={{
        paddingVertical: 12,
        paddingHorizontal: 2,
        marginBottom: 12,
        flexDirection: 'row',
        gap: 10,
        alignItems: 'center',
      }}
      accessibilityLabel="Rotate encouragement"
    >
      <View style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }}>
        <BotanicalMotif kind={sprig} size={40} opacity={0.82} />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: theme.text,
            fontFamily: theme.fonts.serifItalic,
            fontSize: 15,
            lineHeight: 20,
          }}
        >
          {`"${item.text}"`}
        </Text>
        <Text style={{ color: theme.textMuted, fontSize: 11.5, marginTop: 3, fontWeight: '600' }}>
          {item.ref}
        </Text>
      </View>
    </Pressable>
  );
}
