import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { DECK_EMOJIS, DECK_COLORS } from '@/lib/deckPresets';
import { createDeck } from '@/db/queries';
import * as Haptics from 'expo-haptics';

export default function NewDeck() {
  const { theme } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState<string>(DECK_EMOJIS[0]!);
  const [color, setColor] = useState<string>(DECK_COLORS[0]!);
  const [saving, setSaving] = useState(false);

  const canSave = name.trim().length > 0 && !saving;

  const onSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await createDeck({ name: name.trim(), emoji, color });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err) {
      console.error('createDeck failed:', err);
      Alert.alert('Could not save deck', 'Please try again.');
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.surfaceElevated }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <Pressable onPress={() => router.back()} accessibilityLabel="Cancel">
            <Text style={{ fontSize: 14, color: theme.textMuted, fontWeight: '500' }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontSize: 16, fontWeight: '500', color: theme.text }}>New deck</Text>
          <Pressable
            onPress={onSave}
            disabled={!canSave}
            style={{
              backgroundColor: canSave ? theme.accent : theme.accentSoft,
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 999,
              opacity: canSave ? 1 : 0.6,
            }}
            accessibilityLabel="Save deck"
          >
            {saving ? (
              <ActivityIndicator size="small" color={theme.bg} />
            ) : (
              <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>Save</Text>
            )}
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 6 }}>Name</Text>
          <TextInput
            autoFocus
            value={name}
            onChangeText={setName}
            placeholder="e.g. Glycolysis"
            placeholderTextColor={theme.textTertiary}
            style={{
              backgroundColor: theme.bg,
              borderWidth: 1.5,
              borderColor: theme.border,
              borderRadius: 10,
              paddingVertical: 10,
              paddingHorizontal: 12,
              fontSize: 14,
              color: theme.text,
              marginBottom: 14,
            }}
            returnKeyType="done"
            onSubmitEditing={onSave}
          />

          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 8 }}>Emoji</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {DECK_EMOJIS.map((e) => (
              <Pressable
                key={e}
                onPress={() => {
                  Haptics.selectionAsync();
                  setEmoji(e);
                }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: e === emoji ? theme.accentSoft : theme.bg,
                  borderWidth: 1.5,
                  borderColor: e === emoji ? theme.accent : theme.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 20 }}>{e}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 8 }}>Color</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {DECK_COLORS.map((c) => (
              <Pressable
                key={c}
                onPress={() => {
                  Haptics.selectionAsync();
                  setColor(c);
                }}
                accessibilityLabel={`Color ${c}`}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: c,
                  borderWidth: c === color ? 3 : 0,
                  borderColor: theme.text,
                }}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
