import { useState, useRef } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Switch, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { SegmentedControl } from '@/components/SegmentedControl';
import { DeckPicker } from '@/components/DeckPicker';
import { useSettings, type CardType } from '@/store/settings';
import { createCard } from '@/db/queries';
import * as Haptics from 'expo-haptics';

export default function NewCard() {
  const { theme } = useTheme();
  const router = useRouter();
  const { lastDeckId, lastCardType, addAnother, setLastDeckId, setLastCardType, setAddAnother } = useSettings();

  const [type, setType] = useState<CardType>(lastCardType);
  const [deckId, setDeckId] = useState<string | null>(lastDeckId);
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

  const clozeInputRef = useRef<TextInput | null>(null);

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
          Alert.alert('Could not save card', 'Please mark a non-empty option as correct.');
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
      Alert.alert('Could not save card', 'Please try again.');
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
    <Text style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 6 }}>
      {label}
    </Text>
  );

  const inputStyle = {
    backgroundColor: theme.bg,
    borderWidth: 1.5,
    borderColor: theme.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: theme.text,
  } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.surfaceElevated }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <Pressable onPress={() => router.back()} accessibilityLabel="Cancel">
            <Text style={{ fontSize: 14, color: theme.textMuted, fontWeight: '500' }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontSize: 16, fontWeight: '500', color: theme.text }}>Add card</Text>
          <Pressable
            onPress={onSave}
            disabled={!valid || saving}
            style={{
              backgroundColor: valid ? theme.accent : theme.accentSoft,
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 999,
              opacity: valid ? 1 : 0.5,
            }}
            accessibilityLabel="Save card"
          >
            {saving ? (
              <ActivityIndicator size="small" color={theme.bg} />
            ) : (
              <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>Save</Text>
            )}
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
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

          <DeckPicker selectedId={deckId} onSelect={(d) => setDeckId(d.id)} />

          {type === 'basic' && (
            <>
              {fieldLabel('Front')}
              <TextInput autoFocus value={front} onChangeText={setFront} multiline placeholder="Question or prompt" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 60, marginBottom: 12 }]} />
              {fieldLabel('Back')}
              <TextInput value={back} onChangeText={setBack} multiline placeholder="Answer" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 60, marginBottom: 12 }]} />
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
                style={[inputStyle, { minHeight: 80, marginBottom: 12 }]}
              />
              {fieldLabel('Extra (optional)')}
              <TextInput value={clozeExtra} onChangeText={setClozeExtra} multiline placeholder="Shown after reveal" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 50, marginBottom: 12 }]} />
            </>
          )}

          {type === 'mcq' && (
            <>
              {fieldLabel('Stem')}
              <TextInput autoFocus value={stem} onChangeText={setStem} multiline placeholder="Clinical vignette" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 80, marginBottom: 12 }]} />
              {fieldLabel('Options · tap circle to mark correct')}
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
                    style={[inputStyle, { flex: 1, paddingVertical: 7 }]}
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
                  <TextInput value={hint} onChangeText={setHint} placeholder="Shown before answer reveal" placeholderTextColor={theme.textTertiary} style={[inputStyle, { marginBottom: 12 }]} />
                </>
              )}

              {!showExplanation ? (
                <Pressable onPress={() => setShowExplanation(true)} style={{ paddingVertical: 6 }}>
                  <Text style={{ color: theme.accent, fontSize: 12.5, fontWeight: '500' }}>+ Explanation</Text>
                </Pressable>
              ) : (
                <>
                  {fieldLabel('Explanation')}
                  <TextInput value={explanation} onChangeText={setExplanation} multiline placeholder="Shown after answering" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 60, marginBottom: 12 }]} />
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
    </SafeAreaView>
  );
}
