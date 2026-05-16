import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Modal, Pressable, ScrollView, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronDown, FileUp, Folder, Library, X } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { formatZodError, importMeadowDeck, parseMeadowJson, type MeadowPreview } from '@/lib/import/meadow';
import { importAnkiPreview, parseAnkiPackage, type AnkiPreview } from '@/lib/import/anki';
import type { AnyHref } from '@/lib/router';
import { DECK_COLORS, DECK_ICONS, type DeckIconName, isDeckIconName } from '@/lib/deckPresets';
import { DeckIcon } from '@/components/DeckIcon';
import { cardPreviewText } from '@/lib/cardText';
import { getDeckPath } from '@/db/queries';
import { MoveToSheet } from '@/components/library/MoveToSheet';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import { BotanicalMotif } from '@/components/home/BotanicalMotif';
import { CornerVine } from '@/components/library/CornerVine';
import { DeckShape } from '@/components/library/DeckShape';
import { useRandomMotif } from '@/hooks/useRandomMotif';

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

  const [pasteOpen, setPasteOpen] = useState(false);
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [previewName, setPreviewName] = useState<string | null>(null);
  const [deckName, setDeckName] = useState('');
  const [deckIcon, setDeckIcon] = useState<DeckIconName>(DECK_ICONS[0]!);
  const [deckColor, setDeckColor] = useState(DECK_COLORS[0]!);
  const [importing, setImporting] = useState(false);
  const [loadingFromUri, setLoadingFromUri] = useState(false);
  const handledUriRef = useRef<string | null>(null);
  const [targetParentId, setTargetParentId] = useState<string | null>(incomingParentId ?? null);
  const [targetParentName, setTargetParentName] = useState<string>('Library');
  const [moveSheetOpen, setMoveSheetOpen] = useState(false);
  const [samplesOpen, setSamplesOpen] = useState(false);
  const [errorAlert, setErrorAlert] = useState<{ title: string; body: string } | null>(null);

  const emptyMotif = useRandomMotif(['openingTulip', 'sprig', 'rosebud', 'lavender', 'lily', 'importGreeting']);
  const cornerMotif = useRandomMotif(['cornerVineA', 'cornerVineB', 'cornerFern', 'vine']);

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
          setErrorAlert({ title: 'Could not read file', body: formatZodError(err) });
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
      Haptics.selectionAsync();
      setPasteOpen(false);
    } catch (err) {
      setPreview(null);
      setErrorAlert({ title: 'Could not read file', body: formatZodError(err) });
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
        Haptics.selectionAsync();
        return;
      }
      const contents = await readPickedAsset(asset);
      setText(contents);
      const next = parseMeadowJson(contents);
      loadPreview({ ...next, source: 'meadow' }, asset.name);
      Haptics.selectionAsync();
    } catch (err) {
      setErrorAlert({ title: 'Could not read file', body: formatZodError(err) });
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
      setErrorAlert({ title: 'Import failed', body: formatZodError(err) });
      setImporting(false);
    }
  };

  const resetPreview = () => {
    setPreview(null);
    setPreviewName(null);
    setDeckName('');
    setDeckIcon(DECK_ICONS[0]!);
    setDeckColor(DECK_COLORS[0]!);
    setImporting(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 }}>
        <Pressable
          onPress={() => router.back()}
          style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
          accessibilityLabel="Close import"
        >
          <X size={20} color={theme.text} strokeWidth={1.8} />
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 22, color: theme.text }}>Import</Text>
          <Text style={{ fontSize: 11.5, color: theme.textMuted, marginTop: -2 }}>a deck</Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ paddingHorizontal: 20, paddingTop: 18, position: 'relative', overflow: 'hidden' }}>
          {loadingFromUri && !preview ? (
            <View style={{ paddingVertical: 60, alignItems: 'center' }}>
              <ActivityIndicator color={theme.accent} />
              <Text style={{ color: theme.textMuted, marginTop: 14, fontSize: 13 }}>Opening file…</Text>
            </View>
          ) : !preview ? (
            <View>
              <View style={{ alignItems: 'center', marginVertical: 18 }}>
                <BotanicalMotif kind={emptyMotif} size={88} opacity={0.92} />
              </View>
              <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 28, lineHeight: 32, color: theme.text, textAlign: 'center', marginBottom: 6 }}>
                Import a deck.
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 13.5, lineHeight: 19, textAlign: 'center', marginBottom: 24 }}>
                Bring a Meadow file from Claude, or an Anki package.
              </Text>
              <Pressable
                onPress={pickFile}
                style={{ backgroundColor: theme.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 18 }}
              >
                <FileUp size={17} color={theme.bg} strokeWidth={2} />
                <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Choose file</Text>
              </Pressable>
              <Pressable onPress={() => setPasteOpen(true)} style={{ alignSelf: 'center' }}>
                <Text style={{ color: theme.textMuted, fontSize: 12, textDecorationLine: 'underline' }}>Paste JSON instead</Text>
              </Pressable>
            </View>
          ) : (
            <View>
              <View style={{ alignItems: 'center', marginBottom: 14 }}>
                <DeckShape color={deckColor} emoji={deckIcon} size={56} />
              </View>
              <Text
                style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 22, color: theme.text, textAlign: 'center', marginBottom: 4, lineHeight: 26 }}
                numberOfLines={2}
              >
                {deckName.trim() || preview.deckName}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12, textAlign: 'center', marginBottom: 18 }}>
                {preview.cardCount} cards · {preview.byType.mcq} MCQ · {preview.byType.cloze} cloze · {preview.byType.basic} basic
                {previewName ? `\n${previewName}` : ''}
              </Text>

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
                Deck name
              </Text>
              <TextInput
                value={deckName}
                onChangeText={setDeckName}
                placeholder="Deck name"
                placeholderTextColor={theme.textTertiary}
                style={{
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: 12,
                  paddingVertical: 11,
                  paddingHorizontal: 13,
                  fontSize: 14,
                  color: theme.text,
                  marginBottom: 12,
                }}
              />

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 6 }}>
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
                  borderRadius: 12,
                  paddingVertical: 11,
                  paddingHorizontal: 13,
                  marginBottom: 14,
                }}
              >
                {targetParentId == null ? (
                  <Library size={15} color={theme.accent} strokeWidth={2} />
                ) : (
                  <Folder size={15} color={theme.accent} strokeWidth={2} />
                )}
                <Text style={{ flex: 1, color: theme.text, fontSize: 14 }} numberOfLines={1}>
                  {targetParentName}
                </Text>
                <ChevronDown size={14} color={theme.textTertiary} />
              </Pressable>

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
                Icon
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
                {DECK_ICONS.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setDeckIcon(item);
                    }}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      backgroundColor: item === deckIcon ? deckColor : theme.surfaceElevated,
                      borderWidth: 1,
                      borderColor: item === deckIcon ? deckColor : theme.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <DeckIcon name={item} color={item === deckIcon ? theme.bg : deckColor} size={18} />
                  </Pressable>
                ))}
              </View>

              <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.1, color: theme.textMuted, fontWeight: '700', marginBottom: 8 }}>
                Color
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 18 }}>
                {DECK_COLORS.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setDeckColor(c);
                    }}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: c,
                      borderWidth: c === deckColor ? 3 : 1,
                      borderColor: c === deckColor ? theme.text : theme.border,
                    }}
                  />
                ))}
              </View>

              <Pressable
                onPress={onImport}
                disabled={importing}
                style={{ backgroundColor: theme.accent, borderRadius: 13, paddingVertical: 13, alignItems: 'center', marginBottom: 12 }}
              >
                {importing ? (
                  <ActivityIndicator color={theme.bg} />
                ) : (
                  <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Import deck</Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => setSamplesOpen((o) => !o)}
                style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: theme.border, paddingVertical: 12 }}
              >
                <Text style={{ fontSize: 12.5, color: theme.textMuted }}>Sample cards ({Math.min(preview.cards.length, 5)})</Text>
                <Text style={{ color: theme.textTertiary, fontSize: 14 }}>{samplesOpen ? '▴' : '▾'}</Text>
              </Pressable>

              {samplesOpen && (
                <View style={{ gap: 10, paddingBottom: 8 }}>
                  {preview.cards.slice(0, 5).map((card, index) => {
                    const front = cardPreviewText(card.type === 'basic' ? card.front : card.type === 'cloze' ? card.clozeText : card.stem);
                    const back = cardPreviewText(card.type === 'basic' ? card.back : card.type === 'cloze' ? card.clozeExtra : card.explanation);
                    return (
                      <View key={`${card.type}-${index}`} style={{ paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.border }}>
                        <Text style={{ color: theme.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>
                          {card.type}
                        </Text>
                        <Text style={{ color: theme.text, fontSize: 13, lineHeight: 18 }} numberOfLines={2}>{front}</Text>
                        {back && (
                          <Text style={{ color: theme.textMuted, fontSize: 12, lineHeight: 17, marginTop: 3 }} numberOfLines={2}>{back}</Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              )}

              <Pressable onPress={resetPreview} style={{ alignSelf: 'center', marginTop: 16 }}>
                <Text style={{ color: theme.textMuted, fontSize: 12, textDecorationLine: 'underline' }}>Choose another file</Text>
              </Pressable>
            </View>
          )}
          <CornerVine motif={cornerMotif} size={64} opacity={0.16} />
        </View>
        </TouchableWithoutFeedback>
      </ScrollView>

      <Modal visible={moveSheetOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setMoveSheetOpen(false)}>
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

      <Modal visible={pasteOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setPasteOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
          <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Pressable
                onPress={() => setPasteOpen(false)}
                style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} color={theme.text} strokeWidth={1.8} />
              </Pressable>
              <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 15, color: theme.text }}>Paste JSON</Text>
              <Pressable onPress={() => parseText()} disabled={text.trim().length === 0}>
                <Text style={{ color: text.trim().length === 0 ? theme.textTertiary : theme.accent, fontWeight: '700', fontSize: 14 }}>Preview</Text>
              </Pressable>
            </View>
            <TextInput
              value={text}
              onChangeText={setText}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              placeholder='{"version":1,"deck":{"name":"…"},"cards":[…]}'
              placeholderTextColor={theme.textTertiary}
              style={{
                flex: 1,
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: 14,
                color: theme.text,
                fontSize: 13,
                lineHeight: 19,
                padding: 14,
                textAlignVertical: 'top',
              }}
            />
          </View>
        </SafeAreaView>
      </Modal>

      <ConfirmModal
        visible={!!errorAlert}
        title={errorAlert?.title ?? ''}
        body={errorAlert?.body}
        motif="wiltedBell"
        circleTone="warn"
        cornerMotif="cornerVineB"
        buttons={[{ label: 'OK', variant: 'primary', onPress: () => setErrorAlert(null) }]}
        onDismiss={() => setErrorAlert(null)}
      />
    </SafeAreaView>
  );
}
