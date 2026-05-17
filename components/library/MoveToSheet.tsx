import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Library, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { listChildren, moveDeck, getDeckPath } from '@/db/queries';
import { FolderShape } from './FolderShape';
import { DeckShape } from './DeckShape';
import { CornerVine } from './CornerVine';

interface FolderRow {
  id: string;
  name: string;
  color: string;
  childCount: number;
}

interface MovingPreview {
  kind: 'folder' | 'deck';
  name: string;
  color: string;
  emoji?: string | null;
  fromParentId: string | null;
}

interface Props {
  visible?: boolean;
  movingDeckId?: string;
  moving?: MovingPreview;
  excludeIds?: string[];
  initialParentId: string | null;
  confirmLabel?: string;
  onClose: () => void;
  onSelect: (parentId: string | null) => void;
}

export function MoveToSheet({
  visible = true,
  movingDeckId,
  moving,
  excludeIds = [],
  initialParentId,
  confirmLabel,
  onClose,
  onSelect,
}: Props) {
  const { theme } = useTheme();
  const [currentParent, setCurrentParent] = useState<string | null>(initialParentId);
  const [path, setPath] = useState<{ id: string | null; name: string }[]>([{ id: null, name: 'Library' }]);
  const [fromPath, setFromPath] = useState<string[]>(['Library']);
  const [folders, setFolders] = useState<FolderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (parentId: string | null) => {
    setLoading(true);
    const rows = await listChildren(parentId);
    setFolders(
      rows
        .filter((r) => r.kind === 'folder')
        .map((r) => ({ id: r.id, name: r.name, color: r.color, childCount: r.childCount })),
    );
    if (parentId == null) {
      setPath([{ id: null, name: 'Library' }]);
    } else {
      const chain = await getDeckPath(parentId);
      setPath([{ id: null, name: 'Library' }, ...chain.map((c) => ({ id: c.id as string | null, name: c.name }))]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load(currentParent);
  }, [currentParent, load]);

  useEffect(() => {
    if (!moving) {
      setFromPath(['Library']);
      return;
    }
    (async () => {
      if (moving.fromParentId == null) {
        setFromPath(['Library']);
        return;
      }
      const chain = await getDeckPath(moving.fromParentId);
      setFromPath(['Library', ...chain.map((c) => c.name)]);
    })();
  }, [moving]);

  const enterFolder = (id: string) => {
    Haptics.selectionAsync();
    setCurrentParent(id);
  };

  const popTo = (id: string | null) => {
    Haptics.selectionAsync();
    setCurrentParent(id);
  };

  const here = path[path.length - 1]?.name ?? 'Library';
  const sameAsCurrent = moving ? currentParent === moving.fromParentId : false;
  const buttonLabel = confirmLabel ?? (sameAsCurrent ? 'Already here' : `Move to ${here}`);
  const disabledSet = new Set([...(movingDeckId ? [movingDeckId] : []), ...excludeIds]);

  const confirm = async () => {
    if (busy || sameAsCurrent) return;
    if (movingDeckId) {
      setBusy(true);
      try {
        await moveDeck(movingDeckId, currentParent);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {
        setBusy(false);
        return;
      }
    }
    onSelect(currentParent);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: 12,
            }}
          >
            <Pressable
              onPress={onClose}
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: theme.surfaceElevated,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityLabel="Close"
            >
              <X size={20} color={theme.text} strokeWidth={1.8} />
            </Pressable>
            <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 18, color: theme.text }}>
              {movingDeckId ? 'Move to' : 'Pick folder'}
            </Text>
            <View style={{ width: 38 }} />
          </View>

          {moving && (
            <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  backgroundColor: theme.surfaceElevated,
                  borderRadius: 14,
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                }}
              >
                {moving.kind === 'folder' ? (
                  <FolderShape color={moving.color} size={36} />
                ) : (
                  <DeckShape color={moving.color} emoji={moving.emoji} size={28} />
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 17, color: theme.text }}
                    numberOfLines={1}
                  >
                    {moving.name}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }} numberOfLines={1}>
                    from {fromPath.join(' › ')}
                  </Text>
                </View>
              </View>
            </View>
          )}

          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: moving ? 4 : 14,
              paddingBottom: 8,
              flexDirection: 'row',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            {path.map((crumb, idx) => {
              const isLast = idx === path.length - 1;
              return (
                <View key={crumb.id ?? 'root'} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Pressable onPress={() => !isLast && popTo(crumb.id)}>
                    <Text
                      style={{
                        fontSize: 12,
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        fontWeight: '700',
                        color: isLast ? theme.text : theme.accent,
                      }}
                    >
                      {crumb.name}
                    </Text>
                  </Pressable>
                  {!isLast && (
                    <ChevronRight size={11} color={theme.textTertiary} style={{ marginHorizontal: 4 }} />
                  )}
                </View>
              );
            })}
          </View>

          {loading ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator color={theme.accent} />
            </View>
          ) : (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}>
              {path.length > 1 && (
                <Pressable
                  onPress={() => popTo(path[path.length - 2]?.id ?? null)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                  }}
                >
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      backgroundColor: theme.surfaceElevated,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ChevronLeft size={18} color={theme.text} strokeWidth={1.8} />
                  </View>
                  <Text style={{ fontFamily: theme.fonts.serifMedium, fontSize: 15, color: theme.textMuted }}>
                    Back to {path[path.length - 2]?.name ?? 'Library'}
                  </Text>
                </Pressable>
              )}
              {folders.length === 0 ? (
                <View style={{ paddingVertical: 36, alignItems: 'center' }}>
                  <Library size={32} color={theme.textTertiary} strokeWidth={1.4} />
                  <Text
                    style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center', marginTop: 8, maxWidth: 260 }}
                  >
                    No subfolders here. Tap “{buttonLabel}” to drop it in {here}.
                  </Text>
                </View>
              ) : (
                folders.map((f, idx) => {
                  const disabled = disabledSet.has(f.id);
                  const isLast = idx === folders.length - 1;
                  return (
                    <Pressable
                      key={f.id}
                      onPress={() => !disabled && enterFolder(f.id)}
                      disabled={disabled}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 14,
                        paddingVertical: 13,
                        borderBottomWidth: isLast ? 0 : 1,
                        borderBottomColor: theme.border,
                        opacity: disabled ? 0.4 : 1,
                      }}
                    >
                      <FolderShape color={f.color} size={38} />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{ fontFamily: theme.fonts.serifMedium, fontSize: 17, color: theme.text }}
                          numberOfLines={1}
                        >
                          {f.name}
                        </Text>
                        {disabled ? (
                          <Text style={{ fontSize: 11.5, color: theme.textTertiary, marginTop: 2 }}>
                            would create a loop
                          </Text>
                        ) : (
                          f.childCount > 0 && (
                            <Text style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>
                              {f.childCount} {f.childCount === 1 ? 'item' : 'items'}
                            </Text>
                          )
                        )}
                      </View>
                      <ChevronRight size={16} color={theme.textTertiary} />
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          )}

          <View
            style={{
              borderTopWidth: 1,
              borderTopColor: theme.border,
              padding: 14,
              gap: 8,
              flexDirection: 'row',
            }}
          >
            <Pressable
              onPress={onClose}
              style={{
                flex: 1,
                backgroundColor: theme.surfaceElevated,
                borderRadius: 12,
                paddingVertical: 13,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: theme.textMuted, fontWeight: '700', fontSize: 14 }}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={confirm}
              disabled={busy || sameAsCurrent}
              style={{
                flex: 1.6,
                backgroundColor: sameAsCurrent ? theme.surfaceElevated : theme.accent,
                borderRadius: 12,
                paddingVertical: 13,
                alignItems: 'center',
                opacity: sameAsCurrent ? 0.6 : 1,
              }}
            >
              {busy ? (
                <ActivityIndicator color={theme.bg} />
              ) : (
                <Text
                  style={{ color: sameAsCurrent ? theme.textMuted : theme.bg, fontWeight: '700', fontSize: 14 }}
                  numberOfLines={1}
                >
                  {buttonLabel}
                </Text>
              )}
            </Pressable>
          </View>
          <CornerVine motif="cornerVineB" size={60} opacity={0.14} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}
