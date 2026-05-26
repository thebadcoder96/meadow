import { useEffect } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { Flag, RotateCcw, XCircle } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import type { SessionReview } from '@/hooks/useStudySession';
import { cardPreviewText } from '@/lib/cardText';
import { CompletionFlower, type CompletionFlowerKind } from './CompletionFlower';

interface Props {
  total: number;
  missed: SessionReview[];
  marked: SessionReview[];
  onReviewMissed: () => void;
  onReviewMarked: () => void;
  onDone: () => void;
}

function uniqueCount(items: SessionReview[]) {
  return new Set(items.map((item) => item.card.id)).size;
}

function cardTitle(item: SessionReview) {
  const card = item.card;
  return cardPreviewText(card.type === 'basic' ? card.front : card.type === 'cloze' ? card.clozeText : card.stem);
}

export function SessionSummary({ total, missed, marked, onReviewMissed, onReviewMarked, onDone }: Props) {
  const { theme } = useTheme();
  const missedCount = uniqueCount(missed);
  const markedCount = uniqueCount(marked);
  const cleanCount = Math.max(0, total - missedCount);
  const bloom = useSharedValue(0);
  const content = useSharedValue(0);
  const stats = useSharedValue(0);
  const actions = useSharedValue(0);
  const flowerKind: CompletionFlowerKind = cleanCount === total && total >= 10
    ? 'sunflower'
    : total >= 30
      ? 'rose'
      : missedCount === 0
        ? 'daisy'
        : markedCount > 0
          ? 'forgetMeNot'
          : 'lily';
  const flowerSize = flowerKind === 'sunflower' ? 164 : flowerKind === 'rose' || flowerKind === 'lily' ? 154 : 142;
  const summaryLine = missedCount > 0
    ? 'A few need another pass, but the stack is moving.'
    : markedCount > 0
      ? 'You saved a few for later. That still counts.'
      : 'One clean pass. Breathe for a second.';

  useEffect(() => {
    bloom.value = withDelay(120, withSpring(1, { damping: 12, stiffness: 92 }));
    content.value = withDelay(520, withSpring(1, { damping: 16, stiffness: 95 }));
    stats.value = withDelay(720, withSpring(1, { damping: 16, stiffness: 95 }));
    actions.value = withDelay(920, withSpring(1, { damping: 16, stiffness: 95 }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [actions, bloom, content, stats]);

  const bloomStyle = useAnimatedStyle(() => ({
    opacity: bloom.value,
    transform: [
      { scale: bloom.value },
      { rotate: `${(1 - bloom.value) * -10}deg` },
    ],
  }));
  const contentStyle = useAnimatedStyle(() => ({
    opacity: content.value,
    transform: [{ translateY: (1 - content.value) * 10 }],
  }));
  const statsStyle = useAnimatedStyle(() => ({
    opacity: stats.value,
    transform: [{ translateY: (1 - stats.value) * 12 }],
  }));
  const actionsStyle = useAnimatedStyle(() => ({
    opacity: actions.value,
    transform: [{ translateY: (1 - actions.value) * 12 }],
  }));

  const Stat = ({ label, value, tone }: { label: string; value: number; tone: string }) => (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 30, color: tone, marginBottom: 1 }}>{value}</Text>
      <Text style={{ fontSize: 11.5, color: theme.textMuted, fontWeight: '700' }}>{label}</Text>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 34, paddingBottom: 28 }}>
      <View style={{ alignItems: 'center', marginBottom: 24 }}>
        <Animated.View
          style={[
            {
              width: 190,
              minHeight: 190,
              alignItems: 'center',
              justifyContent: 'flex-end',
              marginBottom: 4,
            },
            bloomStyle,
          ]}
        >
          <View
            style={{
              position: 'absolute',
              bottom: 18,
              width: 148,
              height: 148,
              borderRadius: 74,
              backgroundColor: theme.accentSoft,
              opacity: theme.id === 'midnight' ? 0.45 : 0.7,
            }}
          />
          <CompletionFlower kind={flowerKind} size={flowerSize} opacity={0.98} />
        </Animated.View>
        <Animated.View style={[{ alignItems: 'center' }, contentStyle]}>
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 34, lineHeight: 40, color: theme.text, textAlign: 'center', marginBottom: 8 }}>
            Session complete
          </Text>
          <Text style={{ fontSize: 15, color: theme.textMuted, textAlign: 'center', lineHeight: 22, maxWidth: 300 }}>
            Reviewed {total} {total === 1 ? 'card' : 'cards'}. {summaryLine}
          </Text>
        </Animated.View>
      </View>

      <Animated.View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 8,
            paddingVertical: 8,
            marginBottom: 20,
          },
          statsStyle,
        ]}
      >
        <Stat label="clear" value={cleanCount} tone={theme.accent} />
        <View style={{ width: 1, height: 34, backgroundColor: theme.border }} />
        <Stat label="missed" value={missedCount} tone={theme.error} />
        <View style={{ width: 1, height: 34, backgroundColor: theme.border }} />
        <Stat label="marked" value={markedCount} tone={theme.textTertiary} />
      </Animated.View>

      {(missedCount > 0 || markedCount > 0) && (
        <View style={{ backgroundColor: theme.surface, borderRadius: 14, borderWidth: 1, borderColor: theme.border, padding: 14, marginBottom: 16 }}>
          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '700', marginBottom: 10 }}>
            Review queue
          </Text>
          {missed.slice(0, 3).map((item) => (
            <View key={`missed-${item.card.id}`} style={{ flexDirection: 'row', gap: 9, marginBottom: 9 }}>
              <XCircle size={15} color={theme.error} />
              <Text style={{ flex: 1, color: theme.text, fontSize: 12.5, lineHeight: 18 }} numberOfLines={2}>
                {cardTitle(item)}
              </Text>
            </View>
          ))}
          {marked.slice(0, 3).map((item) => (
            <View key={`marked-${item.card.id}`} style={{ flexDirection: 'row', gap: 9, marginBottom: 9 }}>
              <Flag size={15} color={theme.textTertiary} />
              <Text style={{ flex: 1, color: theme.text, fontSize: 12.5, lineHeight: 18 }} numberOfLines={2}>
                {cardTitle(item)}
              </Text>
            </View>
          ))}
        </View>
      )}

      <Animated.View style={[{ gap: 9 }, actionsStyle]}>
        {missedCount > 0 && (
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onReviewMissed();
            }}
            style={{ backgroundColor: theme.errorSoft, borderRadius: 12, paddingVertical: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}
          >
            <RotateCcw size={16} color={theme.error} />
            <Text style={{ color: theme.error, fontSize: 14, fontWeight: '700' }}>Review missed</Text>
          </Pressable>
        )}
        {markedCount > 0 && (
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              onReviewMarked();
            }}
            style={{ backgroundColor: theme.accentSoft, borderRadius: 12, paddingVertical: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}
          >
            <Flag size={16} color={theme.accent} />
            <Text style={{ color: theme.accent, fontSize: 14, fontWeight: '700' }}>Review marked</Text>
          </Pressable>
        )}
        <Pressable
          onPress={onDone}
          style={{ backgroundColor: theme.accent, borderRadius: 12, paddingVertical: 13, alignItems: 'center' }}
        >
          <Text style={{ color: theme.bg, fontSize: 14, fontWeight: '700' }}>Done</Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}
