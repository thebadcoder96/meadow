import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { DECK_ICONS, DECK_COLORS, type DeckIconName } from '@/lib/deckPresets';
import { createDeck } from '@/db/queries';
import { DeckIcon } from '@/components/DeckIcon';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import * as Haptics from 'expo-haptics';

export default function NewDeck() {
  const { theme } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<DeckIconName>(DECK_ICONS[0]!);
  const [color, setColor] = useState<string>(DECK_COLORS[0]!);
  const [saving, setSaving] = useState(false);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);

  const canSave = name.trim().length > 0 && !saving;

  const onSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await createDeck({ name: name.trim(), emoji: icon, color });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err) {
      console.error('createDeck failed:', err);
      setErrorAlert('Please try again.');
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Close new deck"
            style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={20} color={theme.text} strokeWidth={1.8} />
          </Pressable>
          <Pressable
            onPress={onSave}
            disabled={!canSave}
            style={{
              backgroundColor: canSave ? theme.accent : theme.accentSoft,
              minWidth: 58,
              height: 38,
              paddingHorizontal: 14,
              borderRadius: 13,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: canSave ? 1 : 0.6,
            }}
            accessibilityLabel="Save deck"
          >
            {saving ? (
              <ActivityIndicator size="small" color={theme.bg} />
            ) : (
              <Text style={{ color: canSave ? theme.bg : theme.accent, fontWeight: '700', fontSize: 14 }}>Save</Text>
            )}
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 34, lineHeight: 38, color: theme.text, marginBottom: 5 }}>
            New deck
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 13.5, lineHeight: 20, marginBottom: 22 }}>
            Give this study set a clear name, icon, and color.
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 18, padding: 14, marginBottom: 20 }}>
            <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
              <DeckIcon name={icon} color={theme.bg} size={27} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: theme.fonts.serifSemiBold, fontSize: 20 }} numberOfLines={1}>
                {name.trim() || 'Deck preview'}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12.5, marginTop: 2 }}>
                This is how it will appear on home.
              </Text>
            </View>
          </View>

          <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 7 }}>Name</Text>
          <TextInput
            autoFocus
            value={name}
            onChangeText={setName}
            placeholder="Renal physiology"
            placeholderTextColor={theme.textTertiary}
            style={{
              backgroundColor: theme.surface,
              borderWidth: 1.5,
              borderColor: theme.border,
              borderRadius: 14,
              paddingVertical: 13,
              paddingHorizontal: 14,
              fontSize: 16,
              color: theme.text,
              marginBottom: 18,
            }}
            returnKeyType="done"
            onSubmitEditing={onSave}
          />

          <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 9 }}>Icon</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            {DECK_ICONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  Haptics.selectionAsync();
                  setIcon(item);
                }}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  backgroundColor: item === icon ? color : theme.surface,
                  borderWidth: 1.5,
                  borderColor: item === icon ? color : theme.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <DeckIcon name={item} color={item === icon ? theme.bg : color} size={25} />
              </Pressable>
            ))}
          </View>

          <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 9 }}>Color</Text>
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
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: c,
                  borderWidth: c === color ? 3 : 1,
                  borderColor: c === color ? theme.text : theme.border,
                }}
              />
            ))}
          </View>
        </ScrollView>
      </View>
      <ConfirmModal
        visible={!!errorAlert}
        title="Could not save deck"
        body={errorAlert ?? undefined}
        motif="wiltedBell"
        circleTone="warn"
        buttons={[{ label: 'OK', variant: 'primary', onPress: () => setErrorAlert(null) }]}
        onDismiss={() => setErrorAlert(null)}
      />
    </SafeAreaView>
  );
}
