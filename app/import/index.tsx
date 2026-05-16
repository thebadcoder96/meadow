import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronDown, FileUp, Folder, RefreshCw, X } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { formatZodError, importMeadowDeck, parseMeadowJson, type MeadowPreview } from '@/lib/import/meadow';
import { importAnkiPreview, parseAnkiPackage, type AnkiPreview } from '@/lib/import/anki';
import { DeckIcon } from '@/components/DeckIcon';
import type { AnyHref } from '@/lib/router';
import { DECK_COLORS, DECK_ICONS, type DeckIconName, isDeckIconName } from '@/lib/deckPresets';
import { cardPreviewText } from '@/lib/cardText';
import { getDeckPath } from '@/db/queries';
import { MoveToSheet } from '@/components/library/MoveToSheet';

const sample = `{
  "version": 1,
  "deck": {
    "name": "Renal physiology",
    "icon": "stethoscope",
    "color": "#55785D"
  },
  "cards": [
    {
      "type": "mcq",
      "stem": "A patient presents with flank pain and hematuria. Which structure is most likely involved?",
      "options": ["Ureter", "Spleen", "Liver", "Pancreas"],
      "correctIndex": 0,
      "explanation": "A ureteral stone classically causes flank pain with hematuria."
    }
  ]
}`;

async function readPickedAsset(asset: DocumentPicker.DocumentPickerAsset) {
  if (asset.file) return asset.file.text();
  if (asset.base64) {
    const binary = globalThis.atob?.(asset.base64);
    if (binary) return binary;
  }
  return FileSystem.readAsStringAsync(asset.uri);
}

function base64ToBytes(input: string): Uint8Array {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = input.replace(/[^A-Za-z0-9+/=]/g, '');
  const bytes: number[] = [];

  for (let i = 0; i < clean.length; i += 4) {
    const a = chars.indexOf(clean[i] ?? 'A');
    const b = chars.indexOf(clean[i + 1] ?? 'A');
    const c = clean[i + 2] === '=' ? -1 : chars.indexOf(clean[i + 2] ?? 'A');
    const d = clean[i + 3] === '=' ? -1 : chars.indexOf(clean[i + 3] ?? 'A');
    if (a < 0 || b < 0) continue;

    bytes.push((a << 2) | (b >> 4));
    if (c >= 0) bytes.push(((b & 15) << 4) | (c >> 2));
    if (c >= 0 && d >= 0) bytes.push(((c & 3) << 6) | d);
  }

  return new Uint8Array(bytes);
}

async function readPickedAssetBytes(asset: DocumentPicker.DocumentPickerAsset): Promise<Uint8Array> {
  if (asset.file) return new Uint8Array(await asset.file.arrayBuffer());
  if (asset.base64) return base64ToBytes(asset.base64);
  const base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.Base64 });
  return base64ToBytes(base64);
}

type ImportPreview =
  | ({ source: 'meadow' } & MeadowPreview)
  | ({ source: 'anki' } & AnkiPreview);

export default function ImportDeck() {
  const { theme } = useTheme();
  const router = useRouter();
  const { fileUri, parentId: incomingParentId } = useLocalSearchParams<{ fileUri?: string; parentId?: string }>();
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [previewName, setPreviewName] = useState<string | null>(null);
  const [deckName, setDeckName] = useState('');
  const [deckIcon, setDeckIcon] = useState<DeckIconName>(DECK_ICONS[0]!);
  const [deckColor, setDeckColor] = useState(DECK_COLORS[0]!);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [loadingFromUri, setLoadingFromUri] = useState(false);
  const handledUriRef = useRef<string | null>(null);
  const [targetParentId, setTargetParentId] = useState<string | null>(incomingParentId ?? null);
  const [targetParentName, setTargetParentName] = useState<string>('Library');
  const [moveSheetOpen, setMoveSheetOpen] = useState(false);

  useEffect(() => {
    if (!targetParentId) {
      setTargetParentName('Library');
      return;
    }
    (async () => {
      const path = await getDeckPath(targetParentId);
      setTargetParentName(path[path.length - 1]?.name ?? 'Library');
    })();
  }, [targetParentId]);

  const loadPreview = (next: ImportPreview, name: string | null) => {
    setPreview(next);
    setPreviewName(name);
    setDeckName(next.deckName);
    setDeckIcon(isDeckIconName(next.deckIcon) ? next.deckIcon : DECK_ICONS[0]!);
    setDeckColor(DECK_COLORS.includes(next.deckColor) ? next.deckColor : DECK_COLORS[0]!);
  };

  useEffect(() => {
    if (!fileUri || handledUriRef.current === fileUri) return;
    handledUriRef.current = fileUri;
    let cancelled = false;
    (async () => {
      setLoadingFromUri(true);
      setError(null);
      try {
        const lower = fileUri.toLowerCase();
        const fileName = decodeURIComponent(fileUri.split('/').pop() ?? 'imported.meadow');
        if (lower.endsWith('.apkg')) {
          const base64 = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.Base64 });
          const bytes = base64ToBytes(base64);
          const next = await parseAnkiPackage(bytes);
          if (cancelled) return;
          loadPreview({ ...next, source: 'anki' }, fileName);
        } else {
          const contents = await FileSystem.readAsStringAsync(fileUri);
          if (cancelled) return;
          setText(contents);
          const next = parseMeadowJson(contents);
          loadPreview({ ...next, source: 'meadow' }, fileName);
        }
        Haptics.selectionAsync();
      } catch (err) {
        if (!cancelled) {
          setPreview(null);
          setError(formatZodError(err));
        }
      } finally {
        if (!cancelled) setLoadingFromUri(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fileUri]);

  const parseText = (value = text) => {
    try {
      const next = parseMeadowJson(value);
      loadPreview({ ...next, source: 'meadow' }, 'Pasted Meadow JSON');
      setError(null);
      Haptics.selectionAsync();
    } catch (err) {
      setPreview(null);
      setError(formatZodError(err));
    }
  };

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/json', '*/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset) return;

      if (asset.name.toLowerCase().endsWith('.apkg')) {
        const bytes = await readPickedAssetBytes(asset);
        const next = await parseAnkiPackage(bytes);
        setText('');
        loadPreview({ ...next, source: 'anki' }, asset.name);
        setError(null);
        Haptics.selectionAsync();
        return;
      }

      const contents = await readPickedAsset(asset);
      setText(contents);
      const next = parseMeadowJson(contents);
      loadPreview({ ...next, source: 'meadow' }, asset.name);
      setError(null);
      Haptics.selectionAsync();
    } catch (err) {
      Alert.alert('Could not read file', formatZodError(err));
    }
  };

  const onImport = async () => {
    if (!preview || importing) return;
    setImporting(true);
    try {
      const overrides = {
        name: deckName.trim() || preview.deckName,
        icon: deckIcon,
        color: deckColor,
        parentId: targetParentId,
      };
      const result = preview.source === 'anki'
        ? await importAnkiPreview(preview, overrides)
        : await importMeadowDeck(preview.parsed, overrides);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace(`/deck/${result.deckId}` as AnyHref);
    } catch (err) {
      Alert.alert('Import failed', formatZodError(err));
      setImporting(false);
    }
  };

  const resetPreview = () => {
    setPreview(null);
    setPreviewName(null);
    setDeckName('');
    setDeckIcon(DECK_ICONS[0]!);
    setDeckColor(DECK_COLORS[0]!);
    setError(null);
    setImporting(false);
  };

  const renderPreviewCard = (compact = false) => {
    if (!preview) return null;
    return (
      <View style={{ backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 18, padding: 15 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 12 }}>
          <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: deckColor, alignItems: 'center', justifyContent: 'center' }}>
            <DeckIcon name={deckIcon} color={theme.bg} size={24} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 23, color: theme.text }} numberOfLines={1}>
              {deckName.trim() || preview.deckName}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12.5, marginTop: 2 }}>
              {preview.cardCount} cards - {preview.byType.mcq} MCQ - {preview.byType.cloze} cloze - {preview.byType.basic} basic
            </Text>
            <Text style={{ color: theme.textTertiary, fontSize: 11.5, marginTop: 2 }} numberOfLines={1}>
              {preview.source === 'anki' ? 'Anki package' : 'Meadow JSON'}{previewName ? ` - ${previewName}` : ''}
            </Text>
          </View>
        </View>

        <View style={{ marginBottom: 14 }}>
          <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 7 }}>
            Deck name
          </Text>
          <TextInput
            value={deckName}
            onChangeText={setDeckName}
            placeholder="Deck name"
            placeholderTextColor={theme.textTertiary}
            style={{
              backgroundColor: theme.surfaceElevated,
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: 14,
              color: theme.text,
              fontSize: 15,
              paddingVertical: 11,
              paddingHorizontal: 12,
              marginBottom: 12,
            }}
          />

          <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 7 }}>
            Folder
          </Text>
          <Pressable
            onPress={() => setMoveSheetOpen(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              backgroundColor: theme.surfaceElevated,
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: 14,
              paddingVertical: 12,
              paddingHorizontal: 13,
              marginBottom: 12,
            }}
          >
            <Folder size={16} color={theme.accent} strokeWidth={2} />
            <Text style={{ flex: 1, color: theme.text, fontSize: 14 }} numberOfLines={1}>
              {targetParentName}
            </Text>
            <ChevronDown size={14} color={theme.textTertiary} />
          </Pressable>

          <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
            Icon
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {DECK_ICONS.map((item) => (
              <Pressable
                key={item}
                onPress={() => {
                  Haptics.selectionAsync();
                  setDeckIcon(item);
                }}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  backgroundColor: item === deckIcon ? deckColor : theme.surfaceElevated,
                  borderWidth: 1,
                  borderColor: item === deckIcon ? deckColor : theme.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <DeckIcon name={item} color={item === deckIcon ? theme.bg : deckColor} size={20} />
              </Pressable>
            ))}
          </View>

          <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
            Color
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
            {DECK_COLORS.map((color) => (
              <Pressable
                key={color}
                onPress={() => {
                  Haptics.selectionAsync();
                  setDeckColor(color);
                }}
                accessibilityLabel={`Deck color ${color}`}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: color,
                  borderWidth: color === deckColor ? 3 : 1,
                  borderColor: color === deckColor ? theme.text : theme.border,
                }}
              />
            ))}
          </View>
        </View>

        <Pressable
          onPress={onImport}
          disabled={importing}
          style={{ backgroundColor: theme.accent, borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginBottom: compact ? 0 : 14 }}
        >
          {importing ? (
            <ActivityIndicator size="small" color={theme.bg} />
          ) : (
            <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Import deck</Text>
          )}
        </Pressable>

        {!compact && (
          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700' }}>
              Sample cards
            </Text>
            {preview.cards.slice(0, 5).map((card, index) => {
              const front = cardPreviewText(card.type === 'basic' ? card.front : card.type === 'cloze' ? card.clozeText : card.stem);
              const back = cardPreviewText(card.type === 'basic' ? card.back : card.type === 'cloze' ? card.clozeExtra : card.explanation);
              return (
                <View key={`${card.type}-${index}`} style={{ paddingTop: index === 0 ? 0 : 10, borderTopWidth: index === 0 ? 0 : 1, borderTopColor: theme.border }}>
                  <Text style={{ color: theme.accent, fontSize: 10.5, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>
                    {card.type}
                  </Text>
                  <Text style={{ color: theme.text, fontSize: 13.5, lineHeight: 19 }} numberOfLines={2}>
                    {front}
                  </Text>
                  {back && (
                    <Text style={{ color: theme.textMuted, fontSize: 12.5, lineHeight: 18, marginTop: 3 }} numberOfLines={2}>
                      {back}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Close import"
            style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={24} color={theme.text} strokeWidth={1.8} />
          </Pressable>
          <View style={{ width: 38 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 34, lineHeight: 38, color: theme.text, marginBottom: 5 }}>
            {preview ? 'Ready to import' : loadingFromUri ? 'Opening file…' : 'Import decks'}
          </Text>
          <Text style={{ color: theme.textMuted, fontSize: 13.5, lineHeight: 20, marginBottom: 18 }}>
            {preview
              ? 'Check the deck count and a few sample cards before adding it to Meadow.'
              : loadingFromUri
                ? 'Reading the Meadow file you opened.'
                : 'Bring in a Claude-generated Meadow file, or import a fresh Anki package.'}
          </Text>

          {loadingFromUri && !preview ? (
            <View style={{ paddingVertical: 32, alignItems: 'center' }}>
              <ActivityIndicator color={theme.accent} />
            </View>
          ) : preview ? (
            <>
              {renderPreviewCard()}
              <Pressable
                onPress={resetPreview}
                style={{
                  backgroundColor: theme.surfaceElevated,
                  borderRadius: 14,
                  paddingVertical: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 7,
                  marginTop: 12,
                }}
              >
                <RefreshCw size={14} color={theme.accent} strokeWidth={2} />
                <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 13 }}>Choose another file</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                onPress={pickFile}
                style={{
                  backgroundColor: theme.accent,
                  borderRadius: 16,
                  paddingVertical: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <FileUp size={17} color={theme.bg} strokeWidth={2} />
                <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Choose Meadow or Anki file</Text>
              </Pressable>

              <Text style={{ color: theme.textMuted, fontSize: 12.5, lineHeight: 18, marginBottom: 16 }}>
                Anki imports bring cards in as brand-new Meadow cards. Review history and scheduling are intentionally left behind for now.
              </Text>

              <TextInput
                value={text}
                onChangeText={(value) => {
                  setText(value);
                  setPreview(null);
                  setPreviewName(null);
                  setError(null);
                }}
                multiline
                autoCapitalize="none"
                autoCorrect={false}
                placeholder={sample}
                placeholderTextColor={theme.textTertiary}
                style={{
                  backgroundColor: theme.surface,
                  borderWidth: 1.5,
                  borderColor: theme.border,
                  borderRadius: 16,
                  color: theme.text,
                  fontSize: 13,
                  lineHeight: 19,
                  padding: 14,
                  minHeight: 210,
                  textAlignVertical: 'top',
                  marginBottom: 12,
                }}
              />

              <Pressable
                onPress={() => parseText()}
                disabled={text.trim().length === 0}
                style={{
                  backgroundColor: text.trim().length > 0 ? theme.accentSoft : theme.surfaceElevated,
                  borderRadius: 14,
                  paddingVertical: 12,
                  alignItems: 'center',
                  marginBottom: 14,
                  opacity: text.trim().length > 0 ? 1 : 0.65,
                }}
              >
                <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 14 }}>Preview import</Text>
              </Pressable>
            </>
          )}

          {error && (
            <View style={{ backgroundColor: theme.errorSoft, borderRadius: 14, padding: 12, marginBottom: 14 }}>
              <Text style={{ color: theme.error, fontSize: 12.5, lineHeight: 18 }}>{error}</Text>
            </View>
          )}
        </ScrollView>
      </View>
      <Modal
        visible={moveSheetOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setMoveSheetOpen(false)}
      >
        <MoveToSheet
          initialParentId={targetParentId}
          confirmLabel="Use this folder"
          onClose={() => setMoveSheetOpen(false)}
          onSelect={(parentId) => {
            setTargetParentId(parentId);
            setMoveSheetOpen(false);
          }}
        />
      </Modal>
    </SafeAreaView>
  );
}
