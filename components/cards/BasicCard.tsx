import { View, Text, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';
import type { Card } from '@/db/schema';

interface Props {
  card: Card;
  revealed: boolean;
  onReveal: () => void;
}

export function BasicCard({ card, revealed, onReveal }: Props) {
  const { theme } = useTheme();
  const flip = useSharedValue(revealed ? 1 : 0);
  if (revealed && flip.value !== 1) flip.value = withSpring(1, { damping: 14, stiffness: 90 });
  if (!revealed && flip.value !== 0) flip.value = withSpring(0, { damping: 14, stiffness: 90 });

  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]),
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]),
  }));

  return (
    <Pressable onPress={onReveal} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
      <View style={{ minHeight: 240, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ position: 'absolute', alignItems: 'center', maxWidth: 320 }, frontStyle]}>
          <Markdown source={card.front ?? ''} style={{ fontSize: 22, lineHeight: 32, color: theme.text, textAlign: 'center' }} />
        </Animated.View>
        <Animated.View style={[{ alignItems: 'center', maxWidth: 320 }, backStyle]}>
          <Markdown source={card.back ?? ''} style={{ fontSize: 22, lineHeight: 32, color: theme.text, textAlign: 'center' }} />
        </Animated.View>
      </View>
      {!revealed && (
        <Text style={{ color: theme.textMuted, fontStyle: 'italic', fontSize: 12, marginTop: 18 }}>↑ Tap to reveal</Text>
      )}
    </Pressable>
  );
}
