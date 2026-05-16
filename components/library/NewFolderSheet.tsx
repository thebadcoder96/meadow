import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { createDeck } from '@/db/queries';
import { DECK_COLORS } from '@/lib/deckPresets';

interface Props {
  parentId: string | null;
  parentName: string;
}

export function NewFolderSheet({ parentId, parentName }: Props) {
  const { theme } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [color, setColor] = useState(DECK_COLORS[0]!);
  const [creating, setCreating] = useState(false);

  const onCreate = async () => {
    if (creating || name.trim().length === 0) return;
    setCreating(true);
    try {
      await createDeck({ name: name.trim(), color, parentId, kind: 'folder' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      setCreating(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 14 }}>
        <View style={{ width: 36, height: 4, backgroundColor: theme.border, borderRadius: 2, alignSelf: 'center', marginBottom: 14 }} />
        <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 26, color: theme.text, marginBottom: 4 }}>
          New folder
        </Text>
        <Text style={{ fontSize: 13, color: theme.textMuted, marginBottom: 18 }}>
          Lands inside <Text style={{ fontWeight: '700' }}>{parentName}</Text>.
        </Text>

        <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '700', marginBottom: 7 }}>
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
            paddingVertical: 12,
            paddingHorizontal: 14,
            fontSize: 16,
            color: theme.text,
            marginBottom: 18,
          }}
        />

        <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
          Color
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
          {DECK_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => {
                Haptics.selectionAsync();
                setColor(c);
              }}
              accessibilityLabel={`Folder color ${c}`}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: c,
                borderWidth: c === color ? 3 : 1,
                borderColor: c === color ? theme.text : theme.border,
              }}
            />
          ))}
        </View>

        <Pressable
          onPress={onCreate}
          disabled={creating || name.trim().length === 0}
          style={{
            backgroundColor: name.trim().length === 0 ? theme.surfaceElevated : theme.accent,
            borderRadius: 14,
            paddingVertical: 14,
            alignItems: 'center',
            opacity: name.trim().length === 0 ? 0.6 : 1,
          }}
        >
          {creating ? (
            <ActivityIndicator color={theme.bg} />
          ) : (
            <Text style={{ color: name.trim().length === 0 ? theme.textMuted : theme.bg, fontWeight: '700', fontSize: 14 }}>
              Create folder
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
