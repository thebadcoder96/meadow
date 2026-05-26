import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Switch, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { BookMarked, BookOpen, ChevronLeft, FileUp, Heart, LifeBuoy, Palette, Shield } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Constants from 'expo-constants';
import { BotanicalMotif } from '@/components/home/BotanicalMotif';
import { CornerVine } from '@/components/library/CornerVine';
import { useTheme } from '@/hooks/useTheme';
import { themes, type Theme, type ThemeId } from '@/lib/theme';
import { readSetting, writeSetting } from '@/db/settingsStore';
import { useSettings } from '@/store/settings';
import type { AnyHref } from '@/lib/router';

interface ThemePreviewProps {
  option: Theme;
  active: boolean;
  onPress: () => void;
}

function ThemePreview({ option, active, onPress }: ThemePreviewProps) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: theme.surface,
        borderRadius: 16,
        padding: 12,
        borderWidth: 1.5,
        borderColor: active ? theme.accent : theme.border,
        gap: 10,
      }}
    >
      <View
        style={{
          backgroundColor: option.bg,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: option.border,
          padding: 10,
          minHeight: 78,
          overflow: 'hidden',
        }}
      >
        <View style={{ position: 'absolute', right: -10, top: 8 }}>
          <BotanicalMotif kind={option.id === 'midnight' ? 'verseVine' : 'cornerFern'} size={58} opacity={0.24} />
        </View>
        <View style={{ width: 50, height: 7, borderRadius: 4, backgroundColor: option.accent, marginBottom: 9 }} />
        <View style={{ width: 96, height: 9, borderRadius: 5, backgroundColor: option.text, opacity: 0.86, marginBottom: 7 }} />
        <View style={{ width: 72, height: 6, borderRadius: 3, backgroundColor: option.textMuted, opacity: 0.58 }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>{option.name}</Text>
        {active && <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '700' }}>Selected</Text>}
      </View>
    </Pressable>
  );
}

interface SettingsRowProps {
  icon: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
  onPress?: () => void;
}

function SettingsRow({ icon, title, body, action, onPress }: SettingsRowProps) {
  const { theme } = useTheme();
  const content = (
    <>
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 13,
          backgroundColor: theme.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: '700', marginBottom: 3 }}>{title}</Text>
        <Text style={{ color: theme.textMuted, fontSize: 12, lineHeight: 17 }}>{body}</Text>
      </View>
      {action}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          backgroundColor: theme.surface,
          borderRadius: 14,
          padding: 13,
          borderWidth: 1,
          borderColor: theme.border,
        }}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: theme.surface,
        borderRadius: 14,
        padding: 13,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      {content}
    </View>
  );
}

export default function Settings() {
  const { theme, themeId, setThemeId } = useTheme();
  const router = useRouter();
  const showEncouragement = useSettings((s) => s.showEncouragement);
  const setShowEncouragement = useSettings((s) => s.setShowEncouragement);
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
        marginTop: 20,
        marginBottom: 9,
        fontWeight: '700',
      }}
    >
      {label}
    </Text>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4, marginBottom: 12 }}>
          <Pressable
            onPress={() => router.back()}
            style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
            accessibilityLabel="Back"
          >
            <ChevronLeft color={theme.text} size={24} />
          </Pressable>
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 18, color: theme.text }}>Settings</Text>
          <View style={{ width: 38 }} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          <View
            style={{
              backgroundColor: theme.surface,
              borderRadius: 20,
              padding: 18,
              borderWidth: 1,
              borderColor: theme.border,
              overflow: 'hidden',
            }}
          >
            <Text style={{ fontFamily: theme.fonts.serifSemiBold, color: theme.text, fontSize: 28, lineHeight: 32, marginBottom: 5 }}>
              Meadow, tuned quiet.
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 13, lineHeight: 19, maxWidth: '78%' }}>
              A few small choices for the way study feels.
            </Text>
            <View style={{ position: 'absolute', right: -8, bottom: -16 }}>
              <BotanicalMotif kind="importGreeting" size={104} opacity={0.28} />
            </View>
          </View>

          {sectionLabel('Theme')}
          <View style={{ gap: 9 }}>
            {(Object.keys(themes) as ThemeId[]).map((id) => (
              <ThemePreview
                key={id}
                option={themes[id]}
                active={themeId === id}
                onPress={() => {
                  Haptics.selectionAsync();
                  setThemeId(id);
                }}
              />
            ))}
          </View>

          {sectionLabel('Personal')}
          <View style={{ backgroundColor: theme.surface, borderRadius: 14, padding: 13, borderWidth: 1, borderColor: theme.border }}>
            <Text style={{ color: theme.text, fontSize: 14, fontWeight: '700', marginBottom: 8 }}>Name</Text>
            <TextInput
              value={name}
              onChangeText={persistName}
              placeholder="Your name"
              placeholderTextColor={theme.textTertiary}
              style={{
                backgroundColor: theme.bg,
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: 12,
                paddingVertical: 11,
                paddingHorizontal: 12,
                fontSize: 14,
                color: theme.text,
              }}
            />
          </View>

          {sectionLabel('Study mood')}
          <View style={{ gap: 9 }}>
            <SettingsRow
              icon={<BookOpen size={18} color={theme.accent} strokeWidth={2} />}
              title="Verse and encouragement"
              body="Show the home verse before review."
              action={
                <Switch
                  value={showEncouragement}
                  onValueChange={(value) => {
                    Haptics.selectionAsync();
                    setShowEncouragement(value);
                  }}
                  trackColor={{ true: theme.accent, false: theme.border }}
                  thumbColor={theme.bg}
                />
              }
            />
            <SettingsRow
              icon={<FileUp size={18} color={theme.accent} strokeWidth={2} />}
              title="Import decks"
              body="Open Meadow, JSON, or Anki files."
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/import' as AnyHref);
              }}
            />
          </View>

          {sectionLabel('About')}
          <View style={{ backgroundColor: theme.surface, borderRadius: 16, padding: 15, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: theme.lavenderSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Heart size={18} color={theme.lavender} strokeWidth={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontSize: 14, lineHeight: 20, fontWeight: '700' }}>
                  Meadow Study v{Constants.expoConfig?.version ?? '1.0.0'}
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 3 }}>Built with love by Mishal.</Text>
              </View>
            </View>
            <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Palette size={14} color={theme.textTertiary} />
              <Text style={{ color: theme.textTertiary, fontSize: 11.5 }}>Calm clinical botanical, with a hint of whimsy.</Text>
            </View>
            <CornerVine motif="cornerFern" size={58} opacity={0.14} />
          </View>

          {sectionLabel('Legal & Scripture')}
          <View style={{ gap: 9 }}>
            <SettingsRow
              icon={<Shield size={18} color={theme.accent} strokeWidth={2} />}
              title="Privacy Policy"
              body="Read how Meadow Study handles your data."
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                void Linking.openURL('https://meadow-study.vercel.app/privacy');
              }}
            />
            <SettingsRow
              icon={<LifeBuoy size={18} color={theme.accent} strokeWidth={2} />}
              title="Support"
              body="Get help or contact Mishal."
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                void Linking.openURL('https://meadow-study.vercel.app/support');
              }}
            />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                backgroundColor: theme.surface,
                borderRadius: 14,
                padding: 13,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 13,
                  backgroundColor: theme.accentSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BookMarked size={18} color={theme.accent} strokeWidth={2} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: theme.text, fontSize: 14, fontWeight: '700', marginBottom: 3 }}>
                  Scripture
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 12, lineHeight: 17 }}>
                  Berean Standard Bible, public domain.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
