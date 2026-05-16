import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { updateDeck } from '@/db/queries';
import { DECK_COLORS, DECK_ICONS, type DeckIconName, isDeckIconName } from '@/lib/deckPresets';
import { DeckIcon } from '@/components/DeckIcon';
import { CenteredOverlay } from './CenteredOverlay';
import { CornerVine } from './CornerVine';

interface Props {
  visible: boolean;
  id: string;
  kind: 'folder' | 'deck';
  initialName: string;
  initialColor: string;
  initialEmoji?: string | null;
  onClose: () => void;
  onSaved?: () => void;
}

export function EditEntryOverlay({
  visible,
  id,
  kind,
  initialName,
  initialColor,
  initialEmoji,
  onClose,
  onSaved,
}: Props) {
  const { theme } = useTheme();
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor);
  const [emoji, setEmoji] = useState<DeckIconName>(
    isDeckIconName(initialEmoji) ? initialEmoji : DECK_ICONS[0]!,
  );
  const [saving, setSaving] = useState(false);

  const canSave = name.trim().length > 0 && !saving;

  const onSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await updateDeck(id, {
        name: name.trim(),
        color,
        emoji: kind === 'deck' ? emoji : null,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSaved?.();
      onClose();
    } catch {
      setSaving(false);
    }
  };

  return (
    <CenteredOverlay visible={visible} onDismiss={onClose}>
      <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 22, color: theme.text, marginBottom: 4 }}>
        Edit {kind}
      </Text>
      <Text style={{ fontSize: 13, color: theme.textMuted, marginBottom: 18 }}>
        Tweak the name{kind === 'deck' ? ', icon, ' : ' '}and color.
      </Text>

      <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
        Name
      </Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholderTextColor={theme.textTertiary}
        autoFocus
        style={{
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 12,
          paddingVertical: 11,
          paddingHorizontal: 13,
          fontSize: 15,
          color: theme.text,
          marginBottom: 14,
        }}
      />

      {kind === 'deck' && (
        <>
          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
            Icon
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
            {DECK_ICONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  Haptics.selectionAsync();
                  setEmoji(item);
                }}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  backgroundColor: item === emoji ? color : theme.surfaceElevated,
                  borderWidth: 1,
                  borderColor: item === emoji ? color : theme.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <DeckIcon name={item} color={item === emoji ? theme.bg : color} size={18} />
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
        Color
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {DECK_COLORS.map((c) => (
          <Pressable
            key={c}
            onPress={() => {
              Haptics.selectionAsync();
              setColor(c);
            }}
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: c,
              borderWidth: c === color ? 3 : 1,
              borderColor: c === color ? theme.text : theme.border,
            }}
          />
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable
          onPress={onClose}
          style={{ flex: 1, backgroundColor: theme.surfaceElevated, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
        >
          <Text style={{ color: theme.textMuted, fontWeight: '700', fontSize: 14 }}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={onSave}
          disabled={!canSave}
          style={{
            flex: 1,
            backgroundColor: canSave ? theme.accent : theme.surfaceElevated,
            borderRadius: 12,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: canSave ? 1 : 0.6,
          }}
        >
          {saving ? (
            <ActivityIndicator color={theme.bg} />
          ) : (
            <Text style={{ color: canSave ? theme.bg : theme.textMuted, fontWeight: '700', fontSize: 14 }}>Save</Text>
          )}
        </Pressable>
      </View>
      <CornerVine motif="cornerVineB" placement="topLeft" size={50} opacity={0.16} />
    </CenteredOverlay>
  );
}
