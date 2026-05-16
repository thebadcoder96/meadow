import { useCallback, useState, useRef } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Switch, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { SegmentedControl } from '@/components/SegmentedControl';
import { DeckPicker } from '@/components/DeckPicker';
import { useSettings, type CardType } from '@/store/settings';
import { createCard } from '@/db/queries';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import * as Haptics from 'expo-haptics';

export default function NewCard() {
  const { theme } = useTheme();
  const router = useRouter();
  const { deckId: routeDeckId } = useLocalSearchParams<{ deckId?: string }>();
  const { lastDeckId, lastCardType, addAnother, setLastDeckId, setLastCardType, setAddAnother } = useSettings();

  const [type, setType] = useState<CardType>(lastCardType);
  const [deckId, setDeckId] = useState<string | null>(routeDeckId ?? lastDeckId);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [clozeText, setClozeText] = useState('');
  const [clozeExtra, setClozeExtra] = useState('');
  const [stem, setStem] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const [explanation, setExplanation] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorAlert, setErrorAlert] = useState<{ title: string; body: string } | null>(null);

  const clozeInputRef = useRef<TextInput | null>(null);
  const onSelectDeck = useCallback((deck: { id: string }) => setDeckId(deck.id), []);

  const valid = (() => {
    if (!deckId) return false;
    if (type === 'basic') return front.trim().length > 0 && back.trim().length > 0;
    if (type === 'cloze') return clozeText.includes('{{c1::') || clozeText.includes('{{c2::') || clozeText.includes('{{c3::');
    if (type === 'mcq') {
      if (stem.trim().length === 0) return false;
      if (options.filter((o) => o.trim().length > 0).length < 2) return false;
      if (correctIndex === null) return false;
      // The marked-correct option must still be non-empty
      if ((options[correctIndex] ?? '').trim().length === 0) return false;
      return true;
    }
    return false;
  })();

  const reset = () => {
    setFront('');
    setBack('');
    setClozeText('');
    setClozeExtra('');
    setStem('');
    setOptions(['', '', '', '', '']);
    setCorrectIndex(null);
    setHint('');
    setExplanation('');
    setShowHint(false);
    setShowExplanation(false);
  };

  const onSave = async () => {
    if (!valid || !deckId || saving) return;
    setSaving(true);
    try {
      if (type === 'basic') {
        await createCard({ deckId, type: 'basic', front: front.trim(), back: back.trim() });
      } else if (type === 'cloze') {
        await createCard({ deckId, type: 'cloze', clozeText: clozeText.trim(), clozeIndex: 1, clozeExtra: clozeExtra.trim() || null });
      } else {
        // Remap correctIndex to its position in the filtered options array.
        const filled = options
          .map((o, i) => ({ text: o.trim(), original: i }))
          .filter((o) => o.text.length > 0);
        const remappedCorrect = filled.findIndex((o) => o.original === correctIndex);
        if (remappedCorrect === -1) {
          // Defensive: shouldn't happen since validation guarantees correctIndex points
          // at a non-empty option, but bail rather than persist a broken card.
          setErrorAlert({ title: 'Could not save card', body: 'Please mark a non-empty option as correct.' });
          setSaving(false);
          return;
        }
        await createCard({
          deckId,
          type: 'mcq',
          stem: stem.trim(),
          options: filled.map((o) => o.text),
          correctIndex: remappedCorrect,
          hint: hint.trim() || null,
          explanation: explanation.trim() || null,
        });
      }
      setLastDeckId(deckId);
      setLastCardType(type);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (addAnother) {
        reset();
        setSaving(false);
      } else {
        setSaving(false);
        router.back();
      }
    } catch (err) {
      console.error('createCard failed:', err);
      setErrorAlert({ title: 'Could not save card', body: 'Please try again.' });
      setSaving(false);
    }
  };

  const insertCloze = (n: number) => {
    Haptics.selectionAsync();
    const marker = `{{c${n}::TYPE TEXT}}`;
    setClozeText((prev) => (prev ? prev + ' ' + marker : marker));
    setTimeout(() => clozeInputRef.current?.focus(), 0);
  };

  const fieldLabel = (label: string) => (
    <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 7 }}>
      {label}
    </Text>
  );

  const inputStyle = {
    backgroundColor: theme.surface,
    borderWidth: 1.5,
    borderColor: theme.border,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: theme.text,
  } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Close add card"
            style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={20} color={theme.text} strokeWidth={1.8} />
          </Pressable>
          <Pressable
            onPress={onSave}
            disabled={!valid || saving}
            style={{
              backgroundColor: valid ? theme.accent : theme.accentSoft,
              minWidth: 58,
              height: 38,
              paddingHorizontal: 14,
              borderRadius: 13,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: valid ? 1 : 0.5,
            }}
            accessibilityLabel="Save card"
          >
            {saving ? (
              <ActivityIndicator size="small" color={theme.bg} />
            ) : (
              <Text style={{ color: valid ? theme.bg : theme.accent, fontWeight: '700', fontSize: 14 }}>Save</Text>
            )}
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 34, lineHeight: 38, color: theme.text, marginBottom: 5 }}>
            Add card
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 13.5, lineHeight: 20, marginBottom: 18 }}>
            Capture one useful thing now. Import is better for full Claude-generated sets.
          </Text>

          <View style={{ marginBottom: 14 }}>
            <SegmentedControl
              value={type}
              options={[
                { value: 'basic', label: 'Basic' },
                { value: 'cloze', label: 'Cloze' },
                { value: 'mcq', label: 'MCQ' },
              ]}
              onChange={(v) => {
                setType(v);
                setLastCardType(v);
              }}
            />
          </View>

          <DeckPicker selectedId={deckId} onSelect={onSelectDeck} />

          {type === 'basic' && (
            <>
              {fieldLabel('Front')}
              <TextInput autoFocus value={front} onChangeText={setFront} multiline placeholder="Question or prompt" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 72, marginBottom: 14 }]} />
              {fieldLabel('Back')}
              <TextInput value={back} onChangeText={setBack} multiline placeholder="Answer" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 72, marginBottom: 14 }]} />
            </>
          )}

          {type === 'cloze' && (
            <>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                {[1, 2, 3].map((n) => (
                  <Pressable
                    key={n}
                    onPress={() => insertCloze(n)}
                    style={{ backgroundColor: theme.accentSoft, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 }}
                  >
                    <Text style={{ fontSize: 12, color: theme.accent, fontWeight: '600' }}>+ Cloze {n}</Text>
                  </Pressable>
                ))}
              </View>
              {fieldLabel('Cloze text')}
              <TextInput
                ref={clozeInputRef}
                autoFocus
                value={clozeText}
                onChangeText={setClozeText}
                multiline
                placeholder="The {{c1::rate-limiting}} enzyme of glycolysis is {{c2::PFK-1}}."
                placeholderTextColor={theme.textTertiary}
                style={[inputStyle, { minHeight: 96, marginBottom: 14 }]}
              />
              {fieldLabel('Extra (optional)')}
              <TextInput value={clozeExtra} onChangeText={setClozeExtra} multiline placeholder="Shown after reveal" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 64, marginBottom: 14 }]} />
            </>
          )}

          {type === 'mcq' && (
            <>
              {fieldLabel('Stem')}
              <TextInput autoFocus value={stem} onChangeText={setStem} multiline placeholder="Clinical vignette" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 104, marginBottom: 14 }]} />
              {fieldLabel('Options - tap circle to mark correct')}
              {options.map((opt, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: theme.accentSoft,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '600', color: theme.accent }}>{String.fromCharCode(65 + i)}</Text>
                  </View>
                  <TextInput
                    value={opt}
                    onChangeText={(t) => setOptions((prev) => prev.map((o, idx) => (idx === i ? t : o)))}
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                    placeholderTextColor={theme.textTertiary}
                    style={[inputStyle, { flex: 1, paddingVertical: 9 }]}
                  />
                  <Pressable
                    onPress={() => {
                      Haptics.selectionAsync();
                      setCorrectIndex(i);
                    }}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      borderWidth: 2,
                      borderColor: correctIndex === i ? theme.accent : theme.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    accessibilityLabel={`Mark option ${String.fromCharCode(65 + i)} correct`}
                  >
                    {correctIndex === i && <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: theme.accent }} />}
                  </Pressable>
                </View>
              ))}

              {!showHint ? (
                <Pressable onPress={() => setShowHint(true)} style={{ paddingVertical: 6 }}>
                  <Text style={{ color: theme.accent, fontSize: 12.5, fontWeight: '500' }}>+ Hint</Text>
                </Pressable>
              ) : (
                <>
                  {fieldLabel('Hint')}
                  <TextInput value={hint} onChangeText={setHint} placeholder="Shown before answer reveal" placeholderTextColor={theme.textTertiary} style={[inputStyle, { marginBottom: 14 }]} />
                </>
              )}

              {!showExplanation ? (
                <Pressable onPress={() => setShowExplanation(true)} style={{ paddingVertical: 6 }}>
                  <Text style={{ color: theme.accent, fontSize: 12.5, fontWeight: '500' }}>+ Explanation</Text>
                </Pressable>
              ) : (
                <>
                  {fieldLabel('Explanation')}
                  <TextInput value={explanation} onChangeText={setExplanation} multiline placeholder="Shown after answering" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 78, marginBottom: 14 }]} />
                </>
              )}
            </>
          )}

          <View style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Switch value={addAnother} onValueChange={setAddAnother} trackColor={{ true: theme.accent, false: theme.border }} thumbColor={theme.bg} />
            <Text style={{ fontSize: 13, color: theme.text }}>Add another after save</Text>
          </View>
        </ScrollView>
      </View>
      <ConfirmModal
        visible={!!errorAlert}
        title={errorAlert?.title ?? ''}
        body={errorAlert?.body}
        motif="wiltedBell"
        circleTone="warn"
        buttons={[{ label: 'OK', variant: 'primary', onPress: () => setErrorAlert(null) }]}
        onDismiss={() => setErrorAlert(null)}
      />
    </SafeAreaView>
  );
}
