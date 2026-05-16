import { View, Text, Pressable, ScrollView } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';
import type { Card } from '@/db/schema';
import { StudyStamp } from '@/components/study/StudyStamp';

interface Props {
  card: Card;
  revealed: boolean;
  stampIndex?: number;
  stampSequenceSeed?: string;
  onReveal: () => void;
}

export function BasicCard({ card, revealed, stampIndex, stampSequenceSeed, onReveal }: Props) {
  const { theme } = useTheme();
  const flip = useSharedValue(revealed ? 1 : 0);
  if (revealed && flip.value !== 1) flip.value = withSpring(1, { damping: 14, stiffness: 90 });
  if (!revealed && flip.value !== 0) flip.value = withSpring(0, { damping: 14, stiffness: 90 });

  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]),
    transform: [
      { translateY: interpolate(flip.value, [0, 1], [0, -16]) },
      { scale: interpolate(flip.value, [0, 1], [1, 0.97]) },
    ],
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]),
    transform: [
      { translateY: interpolate(flip.value, [0, 1], [16, 0]) },
      { scale: interpolate(flip.value, [0, 1], [0.98, 1]) },
    ],
  }));

  return (
    <View style={{ flex: 1, paddingHorizontal: 2 }}>
      <Pressable onPress={onReveal} style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.surface,
            overflow: 'hidden',
            shadowColor: theme.text,
            shadowOpacity: theme.id === 'midnight' ? 0 : 0.05,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 10 },
            elevation: 1,
          }}
        >
          <View style={{ position: 'absolute', right: 18, bottom: 10, zIndex: 0 }} pointerEvents="none">
            <StudyStamp seed={card.id} sequenceIndex={stampIndex} sequenceSeed={stampSequenceSeed} size={136} opacity={0.15} />
          </View>

          <Animated.View
            style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, frontStyle]}
            pointerEvents={revealed ? 'none' : 'auto'}
          >
            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 24,
                paddingVertical: 30,
              }}
              showsVerticalScrollIndicator={false}
            >
              <View style={{ maxWidth: 330, paddingHorizontal: 16 }}>
                <Markdown
                  source={card.front ?? ''}
                  style={{ fontFamily: theme.fonts.serif, fontSize: 28, lineHeight: 38, color: theme.text, textAlign: 'center' }}
                  boldStyle={{ fontFamily: theme.fonts.serifSemiBold }}
                  italicStyle={{ fontFamily: theme.fonts.serifItalic }}
                />
              </View>
            </ScrollView>
          </Animated.View>

          <Animated.View
            style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, backStyle]}
            pointerEvents={revealed ? 'auto' : 'none'}
          >
            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 24,
                paddingVertical: 30,
              }}
              showsVerticalScrollIndicator={false}
            >
              <View style={{ maxWidth: 330, paddingHorizontal: 16, alignItems: 'center' }}>
                {revealed && <View style={{ width: 54, height: 1, backgroundColor: theme.accent, opacity: 0.35, marginBottom: 22 }} />}
                <Markdown
                  source={card.back ?? ''}
                  style={{ fontFamily: theme.fonts.serif, fontSize: 28, lineHeight: 38, color: theme.text, textAlign: 'center' }}
                  boldStyle={{ fontFamily: theme.fonts.serifSemiBold }}
                  italicStyle={{ fontFamily: theme.fonts.serifItalic }}
                />
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Pressable>
      {!revealed && (
        <Text style={{ color: theme.textMuted, fontFamily: theme.fonts.serifItalic, fontSize: 13, marginTop: 12, textAlign: 'center' }}>
          Tap to reveal
        </Text>
      )}
    </View>
  );
}
