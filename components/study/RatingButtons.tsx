import { View, Pressable, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Rating, formatInterval, type RatingValue } from '@/lib/fsrs';
import { previewSchedule } from '@/lib/fsrs';
import type { Card } from '@/db/schema';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  card: Card;
  onRate: (rating: RatingValue) => void;
}

const styles: Record<string, { bg: string; fg: string }> = {
  again: { bg: '#F2D9CF', fg: '#8C4536' },
  hard: { bg: '#F2E0BE', fg: '#876530' },
  good: { bg: '#D9E4D8', fg: '#466349' },
  easy: { bg: '#7A9A7E', fg: '#FAF7F0' },
};

export function RatingButtons({ card, onRate }: Props) {
  const { theme } = useTheme();
  const previews = previewSchedule(card);

  const haptic = (rating: RatingValue) => {
    if (rating === Rating.Again) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else if (rating === Rating.Hard) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    else if (rating === Rating.Good) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const Btn = ({ label, rating, kind, intervalDays }: { label: string; rating: RatingValue; kind: keyof typeof styles; intervalDays: number }) => (
    <Pressable
      onPress={() => {
        haptic(rating);
        onRate(rating);
      }}
      style={{
        flex: 1,
        backgroundColor: styles[kind]!.bg,
        borderRadius: 14,
        paddingVertical: 11,
        paddingHorizontal: 4,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: styles[kind]!.fg, fontSize: 13.5, fontWeight: '600', letterSpacing: 0.2 }}>{label}</Text>
      <Text style={{ color: styles[kind]!.fg, fontSize: 11, marginTop: 3, opacity: 0.78 }}>{formatInterval(intervalDays)}</Text>
    </Pressable>
  );

  return (
    <View style={{ flexDirection: 'row', gap: 8, paddingTop: 14, borderTopWidth: 1, borderTopColor: theme.border }}>
      <Btn label="Again" rating={Rating.Again} kind="again" intervalDays={previews.again.scheduledDays} />
      <Btn label="Hard" rating={Rating.Hard} kind="hard" intervalDays={previews.hard.scheduledDays} />
      <Btn label="Good" rating={Rating.Good} kind="good" intervalDays={previews.good.scheduledDays} />
      <Btn label="Easy" rating={Rating.Easy} kind="easy" intervalDays={previews.easy.scheduledDays} />
    </View>
  );
}
