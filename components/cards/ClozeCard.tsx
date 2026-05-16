import { useState } from 'react';
import { View, Text, Pressable, ScrollView, type LayoutChangeEvent } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { parseCloze } from '@/lib/cloze';
import { ExplanationPanel } from '@/components/study/ExplanationPanel';
import type { Card } from '@/db/schema';
import { StudyStamp } from '@/components/study/StudyStamp';

interface Props {
  card: Card;
  revealed: boolean;
  stampIndex?: number;
  stampSequenceSeed?: string;
  onReveal: () => void;
}

export function ClozeCard({ card, revealed, stampIndex, stampSequenceSeed, onReveal }: Props) {
  const { theme } = useTheme();
  const [availH, setAvailH] = useState<number | undefined>(undefined);
  const segments = parseCloze(card.clozeText ?? '', card.clozeIndex ?? 1);

  const onAvailLayout = (e: LayoutChangeEvent) => setAvailH(e.nativeEvent.layout.height);

  return (
    <View style={{ flex: 1, justifyContent: 'center' }} onLayout={onAvailLayout}>
      <Pressable onPress={onReveal}>
        <View
          style={{
            width: '100%',
            minHeight: 220,
            maxHeight: availH,
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 22,
            overflow: 'hidden',
            shadowColor: theme.text,
            shadowOpacity: theme.id === 'midnight' ? 0 : 0.05,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 10 },
            elevation: 1,
          }}
        >
          <View style={{ position: 'absolute', right: 18, top: 8, zIndex: 0 }} pointerEvents="none">
            <StudyStamp seed={`${card.id}-cloze`} sequenceIndex={stampIndex} sequenceSeed={stampSequenceSeed} size={136} opacity={0.13} />
          </View>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              paddingHorizontal: 24,
              paddingVertical: 30,
            }}
            showsVerticalScrollIndicator={false}
          >
            <Text style={{ fontFamily: theme.fonts.serif, fontSize: 25, lineHeight: 38, color: theme.text }}>
              {segments.map((seg, i) => {
                if (seg.kind === 'text') return <Text key={i}>{seg.text}</Text>;
                if (seg.kind === 'reveal')
                  return (
                    <Text key={i} style={{ fontFamily: theme.fonts.serifMedium }}>
                      {seg.text}
                    </Text>
                  );
                if (revealed) {
                  return (
                    <Text
                      key={i}
                      style={{
                        backgroundColor: theme.successSoft,
                        color: theme.text,
                        fontFamily: theme.fonts.serifSemiBold,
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
                      backgroundColor: theme.lavenderSoft,
                      color: theme.lavender,
                      fontFamily: theme.fonts.serifSemiBold,
                      letterSpacing: 1.2,
                      paddingHorizontal: 10,
                    }}
                  >
                    {seg.hint ? seg.hint : '...'}
                  </Text>
                );
              })}
            </Text>

            {revealed && card.clozeExtra && (
              <View style={{ marginTop: 22 }}>
                <ExplanationPanel label="Extra" source={card.clozeExtra} />
              </View>
            )}
          </ScrollView>
        </View>
      </Pressable>
      {!revealed && (
        <Text style={{ color: theme.textMuted, fontFamily: theme.fonts.serifItalic, fontSize: 13, textAlign: 'center', marginTop: 12 }}>
          Tap to reveal
        </Text>
      )}
    </View>
  );
}
