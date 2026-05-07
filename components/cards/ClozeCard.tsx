import { View, Text, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { parseCloze } from '@/lib/cloze';
import { ExplanationPanel } from '@/components/study/ExplanationPanel';
import type { Card } from '@/db/schema';

// Note: the plan originally sketched a reveal-flash animation using
// useSharedValue + withTiming. We removed it because the persistent
// theme.successSoft background on the revealed cloze already gives clear
// visual differentiation, and keeping unused Reanimated shared values
// triggers lint warnings without adding meaningful UX value.

interface Props {
  card: Card;
  revealed: boolean;
  onReveal: () => void;
}

export function ClozeCard({ card, revealed, onReveal }: Props) {
  const { theme } = useTheme();
  const segments = parseCloze(card.clozeText ?? '', card.clozeIndex ?? 1);

  return (
    <Pressable onPress={onReveal} style={{ flex: 1 }}>
      <View style={{ paddingVertical: 16 }}>
        <Text style={{ fontSize: 17, lineHeight: 29, color: theme.text }}>
          {segments.map((seg, i) => {
            if (seg.kind === 'text') return <Text key={i}>{seg.text}</Text>;
            if (seg.kind === 'reveal')
              return (
                <Text key={i} style={{ fontWeight: '500' }}>
                  {seg.text}
                </Text>
              );
            // hidden segment
            if (revealed) {
              return (
                <Text
                  key={i}
                  style={{
                    backgroundColor: theme.successSoft,
                    color: theme.text,
                    fontWeight: '600',
                    paddingHorizontal: 6,
                  }}
                >
                  {seg.text}
                </Text>
              );
            }
            return (
              <Text
                key={i}
                style={{
                  backgroundColor: theme.successSoft,
                  color: theme.accent,
                  fontWeight: '600',
                  letterSpacing: 1.5,
                  paddingHorizontal: 10,
                }}
              >
                {seg.hint ? seg.hint : ' · · · '}
              </Text>
            );
          })}
        </Text>
      </View>

      {revealed && card.clozeExtra && <ExplanationPanel label="Extra" source={card.clozeExtra} />}

      {!revealed && (
        <Text style={{ color: theme.textMuted, fontStyle: 'italic', fontSize: 12, textAlign: 'center', marginTop: 24 }}>
          ↑ Tap to reveal
        </Text>
      )}
    </Pressable>
  );
}
