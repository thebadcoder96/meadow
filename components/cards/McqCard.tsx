import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Lightbulb } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';
import { ExplanationPanel } from '@/components/study/ExplanationPanel';
import type { Card } from '@/db/schema';
import * as Haptics from 'expo-haptics';

interface Props {
  card: Card;
  onAnswered: (selectedIndex: number) => void;
}

export function McqCard({ card, onAnswered }: Props) {
  const { theme } = useTheme();
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  const correctIndex = card.correctIndex ?? -1;
  const options = card.options ?? [];

  const splitStem = (stem: string): { body: string; question: string } => {
    const trimmed = stem.trim();
    const lastQuestionIdx = trimmed.lastIndexOf('?');
    if (lastQuestionIdx === -1) return { body: '', question: trimmed };
    let qStart = lastQuestionIdx;
    while (qStart > 0 && !'.!?\n'.includes(trimmed[qStart - 1]!)) qStart--;
    return {
      body: trimmed.slice(0, qStart).trim(),
      question: trimmed.slice(qStart).trim(),
    };
  };

  const { body, question } = splitStem(card.stem ?? '');

  const onPickOption = (i: number) => {
    if (selected !== null) return;
    Haptics.selectionAsync();
    setSelected(i);
    onAnswered(i);
  };

  const optionStateStyle = (i: number) => {
    if (selected === null) {
      return {
        bg: theme.surface,
        border: theme.border,
        letterBg: theme.successSoft,
        letterFg: theme.accent,
        opacity: 1,
        tag: null as null | { bg: string; fg: string; label: string },
      };
    }
    if (i === correctIndex) {
      return {
        bg: theme.successSoft,
        border: theme.accent,
        letterBg: theme.accent,
        letterFg: theme.bg,
        opacity: 1,
        tag: { bg: 'rgba(122,154,126,0.20)', fg: theme.success, label: 'Correct' },
      };
    }
    if (i === selected) {
      return {
        bg: theme.errorSoft,
        border: theme.error,
        letterBg: theme.error,
        letterFg: theme.bg,
        opacity: 1,
        tag: { bg: theme.errorSoft, fg: theme.error, label: 'Your pick' },
      };
    }
    return {
      bg: theme.surface,
      border: theme.border,
      letterBg: theme.successSoft,
      letterFg: theme.accent,
      opacity: 0.5,
      tag: null as null | { bg: string; fg: string; label: string },
    };
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
      {body.length > 0 && (
        <Markdown
          source={body}
          style={{ fontSize: 14, lineHeight: 22, color: theme.text }}
          boldStyle={{ color: theme.text, fontWeight: '600' }}
        />
      )}
      <Text style={{ fontWeight: '600', marginTop: 12, color: theme.text, fontSize: 14.5, lineHeight: 21, marginBottom: 14 }}>
        {question}
      </Text>

      {card.hint && (
        <View style={{ marginBottom: 14 }}>
          {!showHint ? (
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setShowHint(true);
              }}
              style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: theme.border, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Lightbulb size={13} color={theme.textMuted} strokeWidth={1.8} />
                <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '500' }}>Show hint</Text>
              </View>
            </Pressable>
          ) : (
            <View style={{ backgroundColor: theme.accentSoft, borderRadius: 10, padding: 10 }}>
              <Text style={{ color: theme.text, fontSize: 13, fontStyle: 'italic' }}>{card.hint}</Text>
            </View>
          )}
        </View>
      )}

      <View style={{ gap: 8, marginBottom: 18 }}>
        {options.map((opt, i) => {
          const s = optionStateStyle(i);
          return (
            <Pressable
              key={i}
              onPress={() => onPickOption(i)}
              disabled={selected !== null}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 13,
                borderRadius: 14,
                backgroundColor: s.bg,
                borderWidth: 1.5,
                borderColor: s.border,
                opacity: s.opacity,
              }}
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: s.letterBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: s.letterFg, fontWeight: '600', fontSize: 13 }}>{String.fromCharCode(65 + i)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Markdown source={opt} style={{ fontSize: 14, color: theme.text, lineHeight: 20 }} />
              </View>
              {s.tag && (
                <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: s.tag.bg }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', letterSpacing: 0.3, color: s.tag.fg, textTransform: 'uppercase' }}>{s.tag.label}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {selected !== null && card.explanation && <ExplanationPanel source={card.explanation} />}
    </ScrollView>
  );
}
