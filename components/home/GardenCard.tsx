import { View, Text, Pressable } from 'react-native';
import Svg, { Line, Ellipse } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyHref = any;

interface Props {
  totalDue: number;
  estimatedMinutes: number;
  overdueFromYesterday: number;
}

export function GardenCard({ totalDue, estimatedMinutes, overdueFromYesterday }: Props) {
  const { theme } = useTheme();
  const router = useRouter();

  const onStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/study/all' as AnyHref);
  };

  return (
    <View
      style={{
        backgroundColor: theme.successSoft,
        borderRadius: 18,
        padding: 14,
        marginTop: 'auto',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {/* Static lavender plant — growth stages come in Plan C */}
        <Svg width={36} height={50} viewBox="0 0 36 50">
          <Line x1="18" y1="50" x2="18" y2="28" stroke={theme.accent} strokeWidth={2} />
          <Ellipse cx="18" cy="22" rx="3.5" ry="8" fill="#A083C2" opacity={0.85} />
          <Ellipse cx="14" cy="28" rx="2.5" ry="5" fill="#9B7EBD" opacity={0.7} />
          <Ellipse cx="22" cy="28" rx="2.5" ry="5" fill="#9B7EBD" opacity={0.7} />
        </Svg>

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '500', color: theme.text, letterSpacing: 0.2 }}>
            {totalDue} due · ~{estimatedMinutes} min
          </Text>
          {overdueFromYesterday > 0 && (
            <Text style={{ fontSize: 11.5, color: theme.textMuted, marginTop: 2 }}>
              {overdueFromYesterday} from yesterday
            </Text>
          )}
        </View>

        <Pressable
          onPress={onStart}
          style={{
            backgroundColor: theme.accent,
            borderRadius: 12,
            paddingVertical: 10,
            paddingHorizontal: 22,
          }}
          accessibilityLabel="Start study session"
        >
          <Text style={{ color: theme.bg, fontSize: 14, fontWeight: '600', letterSpacing: 0.3 }}>Start</Text>
        </Pressable>
      </View>
    </View>
  );
}
