import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { createDeck } from '@/db/queries';
import { DECK_COLORS } from '@/lib/deckPresets';
import { CenteredOverlay } from './CenteredOverlay';
import { CornerVine } from './CornerVine';

interface Props {
  visible: boolean;
  parentId: string | null;
  parentPath: string[];
  onClose: () => void;
  onCreated?: () => void;
}

export function NewFolderOverlay({ visible, parentId, parentPath, onClose, onCreated }: Props) {
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [color, setColor] = useState(DECK_COLORS[0]!);
  const [creating, setCreating] = useState(false);

  const onCreate = async () => {
    if (creating || name.trim().length === 0) return;
    setCreating(true);
    try {
      await createDeck({ name: name.trim(), color, parentId, kind: 'folder' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setName('');
      setColor(DECK_COLORS[0]!);
      onCreated?.();
      onClose();
    } catch {
      setCreating(false);
    }
  };

  return (
    <CenteredOverlay visible={visible} onDismiss={onClose}>
      <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 22, color: theme.text, marginBottom: 4 }}>
        New folder
      </Text>
      <Text style={{ fontSize: 13, color: theme.textMuted, marginBottom: 18 }}>
        Lands inside{' '}
        <Text style={{ fontWeight: '700', color: theme.text }}>
          {parentPath.join(' › ')}
        </Text>
        .
      </Text>

      <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
        Name
      </Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Week 3"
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

      <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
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
          onPress={onCreate}
          disabled={creating || name.trim().length === 0}
          style={{
            flex: 1,
            backgroundColor: name.trim().length === 0 ? theme.surfaceElevated : theme.accent,
            borderRadius: 12,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: name.trim().length === 0 ? 0.6 : 1,
          }}
        >
          {creating ? (
            <ActivityIndicator color={theme.bg} />
          ) : (
            <Text style={{ color: name.trim().length === 0 ? theme.textMuted : theme.bg, fontWeight: '700', fontSize: 14 }}>
              Create
            </Text>
          )}
        </Pressable>
      </View>
      <CornerVine motif="cornerVineB" placement="topLeft" size={50} opacity={0.16} />
    </CenteredOverlay>
  );
}
