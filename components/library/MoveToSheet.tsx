import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight, X, Library } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { listChildren, moveDeck, getDeckPath } from '@/db/queries';
import { FolderShape } from './FolderShape';

interface FolderRow {
  id: string;
  name: string;
  color: string;
  childCount: number;
}

interface Props {
  /** When provided, the sheet performs the actual moveDeck. Omit for picker-only (e.g., import target). */
  movingDeckId?: string;
  /** Folder ids that would create a cycle — disabled in the picker. */
  excludeIds?: string[];
  initialParentId: string | null;
  /** Custom label for the bottom action button. Defaults to "Move here". */
  confirmLabel?: string;
  onClose: () => void;
  /** Receives the selected parent id (null = root). For move-mode, called after the DB write succeeds. */
  onSelect: (parentId: string | null) => void;
}

export function MoveToSheet({
  movingDeckId,
  excludeIds = [],
  initialParentId,
  confirmLabel,
  onClose,
  onSelect,
}: Props) {
  const { theme } = useTheme();
  const [currentParent, setCurrentParent] = useState<string | null>(initialParentId);
  const [path, setPath] = useState<{ id: string | null; name: string }[]>([{ id: null, name: 'Library' }]);
  const [folders, setFolders] = useState<FolderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (parentId: string | null) => {
    setLoading(true);
    const rows = await listChildren(parentId);
    setFolders(rows.filter((r) => r.kind === 'folder').map((r) => ({ id: r.id, name: r.name, color: r.color, childCount: r.childCount })));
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

  const enterFolder = (id: string) => {
    Haptics.selectionAsync();
    setCurrentParent(id);
  };

  const popTo = (id: string | null) => {
    Haptics.selectionAsync();
    setCurrentParent(id);
  };

  const confirm = async () => {
    if (busy) return;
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

  const disabledSet = new Set([...(movingDeckId ? [movingDeckId] : []), ...excludeIds]);
  const buttonLabel = confirmLabel ?? `Move here (${path[path.length - 1]?.name ?? 'Library'})`;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Pressable onPress={onClose} style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}>
            <X size={22} color={theme.text} strokeWidth={1.8} />
          </Pressable>
          <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 16, color: theme.text }}>
            {movingDeckId ? 'Move to…' : 'Pick a folder'}
          </Text>
          <View style={{ width: 38 }} />
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 }}>
          {path.map((crumb, idx) => {
            const isLast = idx === path.length - 1;
            return (
              <View key={crumb.id ?? 'root'} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Pressable onPress={() => !isLast && popTo(crumb.id)}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: isLast ? theme.text : theme.accent, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {crumb.name}
                  </Text>
                </Pressable>
                {!isLast && <ChevronRight size={11} color={theme.textTertiary} style={{ marginHorizontal: 4 }} />}
              </View>
            );
          })}
        </View>

        {loading ? (
          <View style={{ paddingVertical: 30, alignItems: 'center' }}>
            <ActivityIndicator color={theme.accent} />
          </View>
        ) : (
          <ScrollView style={{ flex: 1 }}>
            {folders.length === 0 && (
              <Text style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: 24 }}>
                No subfolders here.
              </Text>
            )}
            {folders.map((f) => {
              const disabled = disabledSet.has(f.id);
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
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                    opacity: disabled ? 0.4 : 1,
                  }}
                >
                  <FolderShape color={f.color} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: theme.fonts.serifMedium, fontSize: 16, color: theme.text }} numberOfLines={1}>
                      {f.name}
                    </Text>
                    {disabled ? (
                      <Text style={{ fontSize: 11, color: theme.textTertiary, marginTop: 2 }}>
                        (would create a loop)
                      </Text>
                    ) : (
                      f.childCount > 0 && (
                        <Text style={{ fontSize: 11.5, color: theme.textMuted, marginTop: 2 }}>
                          {f.childCount} {f.childCount === 1 ? 'item' : 'items'}
                        </Text>
                      )
                    )}
                  </View>
                  <ChevronRight size={15} color={theme.textTertiary} />
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <Pressable
          onPress={confirm}
          disabled={busy}
          style={{
            backgroundColor: theme.accent,
            borderRadius: 14,
            paddingVertical: 14,
            alignItems: 'center',
            marginTop: 12,
          }}
        >
          {busy ? (
            <ActivityIndicator color={theme.bg} />
          ) : (
            <Text style={{ color: theme.bg, fontSize: 14, fontWeight: '700' }}>{buttonLabel}</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
