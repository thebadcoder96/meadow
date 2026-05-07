import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { themes, type ThemeId } from '@/lib/theme';
import { readSetting, writeSetting } from '@/db/settingsStore';
import * as Haptics from 'expo-haptics';

export default function Settings() {
  const { theme, themeId, setThemeId } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');

  useEffect(() => {
    readSetting('display_name').then((v) => v && setName(v));
  }, []);

  const persistName = (v: string) => {
    setName(v);
    void writeSetting('display_name', v);
  };

  const sectionLabel = (label: string) => (
    <Text
      style={{
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: 1.4,
        color: theme.textMuted,
        marginBottom: 8,
        marginTop: 18,
        fontWeight: '600',
      }}
    >
      {label}
    </Text>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <Pressable onPress={() => router.back()} style={{ marginBottom: 12, marginTop: 4 }} accessibilityLabel="Back">
          <ChevronLeft color={theme.text} size={28} />
        </Pressable>

        <Text style={{ fontSize: 28, color: theme.text, marginBottom: 4 }}>Settings</Text>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
          {sectionLabel('Theme')}
          <View style={{ gap: 8 }}>
            {(Object.keys(themes) as ThemeId[]).map((id) => {
              const t = themes[id];
              const active = themeId === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setThemeId(id);
                  }}
                  style={{
                    backgroundColor: theme.surface,
                    borderRadius: 12,
                    padding: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    borderWidth: 1.5,
                    borderColor: active ? theme.accent : theme.border,
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.bg, borderWidth: 1, borderColor: theme.border }} />
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.accent }} />
                  <Text style={{ flex: 1, fontSize: 14, color: theme.text, fontWeight: active ? '600' : '500' }}>{t.name}</Text>
                  {active && <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '600' }}>Selected</Text>}
                </Pressable>
              );
            })}
          </View>

          {sectionLabel('Your name (optional)')}
          <TextInput
            value={name}
            onChangeText={persistName}
            placeholder="Aleece"
            placeholderTextColor={theme.textTertiary}
            style={{
              backgroundColor: theme.surface,
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: 10,
              paddingVertical: 10,
              paddingHorizontal: 12,
              fontSize: 14,
              color: theme.text,
            }}
          />

          {sectionLabel('About')}
          <View style={{ backgroundColor: theme.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: theme.border }}>
            <Text style={{ color: theme.text, fontSize: 13, lineHeight: 20 }}>
              meadow · v0.1.0
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 6 }}>
              Built with love by Mishal.
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
