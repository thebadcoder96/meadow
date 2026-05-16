import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronRight, Library } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { listChildren, moveDeck, getDeckPath } from '@/db/queries';
import { CenteredOverlay } from './CenteredOverlay';
import { FolderShape } from './FolderShape';
import { CornerVine } from './CornerVine';

interface FolderRow {
  id: string;
  name: string;
  color: string;
  childCount: number;
}

interface Props {
  visible?: boolean;
  movingDeckId?: string;
  excludeIds?: string[];
  initialParentId: string | null;
  confirmLabel?: string;
  onClose: () => void;
  onSelect: (parentId: string | null) => void;
}

export function MoveToSheet({
  visible = true,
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
  const here = path[path.length - 1]?.name ?? 'Library';
  const buttonLabel = confirmLabel ?? `Move here (${here})`;

  return (
    <CenteredOverlay
      visible={visible}
      onDismiss={onClose}
      cardStyle={{ maxWidth: 380, maxHeight: '78%', paddingHorizontal: 0, paddingVertical: 0 }}
    >
      <View style={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 12 }}>
        <Text
          style={{
            fontSize: 10,
            textTransform: 'uppercase',
            letterSpacing: 1.2,
            color: theme.textMuted,
            fontWeight: '700',
            marginBottom: 6,
          }}
        >
          {movingDeckId ? 'Move to…' : 'Pick a folder'}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
          {path.map((crumb, idx) => {
            const isLast = idx === path.length - 1;
            return (
              <View key={crumb.id ?? 'root'} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Pressable onPress={() => !isLast && popTo(crumb.id)}>
                  <Text
                    style={{
                      fontFamily: theme.fonts.serifSemiBold,
                      fontSize: isLast ? 20 : 14,
                      color: isLast ? theme.text : theme.accent,
                      fontWeight: isLast ? '600' : '700',
                    }}
                  >
                    {crumb.name}
                  </Text>
                </Pressable>
                {!isLast && (
                  <ChevronRight size={12} color={theme.textTertiary} style={{ marginHorizontal: 4 }} />
                )}
              </View>
            );
          })}
        </View>
      </View>

      <View style={{ borderTopWidth: 1, borderTopColor: theme.border }} />

      {loading ? (
        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
          <ActivityIndicator color={theme.accent} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 8 }}>
          {folders.length === 0 && (
            <View style={{ paddingVertical: 28, alignItems: 'center' }}>
              <Library size={32} color={theme.textTertiary} strokeWidth={1.4} />
              <Text style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center', marginTop: 8 }}>
                No subfolders here.
              </Text>
            </View>
          )}
          {folders.map((f, idx) => {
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
                  paddingVertical: 12,
                  borderBottomWidth: isLast ? 0 : 1,
                  borderBottomColor: theme.border,
                  opacity: disabled ? 0.4 : 1,
                }}
              >
                <FolderShape color={f.color} size={34} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontFamily: theme.fonts.serifMedium, fontSize: 16, color: theme.text }}
                    numberOfLines={1}
                  >
                    {f.name}
                  </Text>
                  {disabled ? (
                    <Text style={{ fontSize: 11, color: theme.textTertiary, marginTop: 2 }}>
                      would create a loop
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

      <View style={{ borderTopWidth: 1, borderTopColor: theme.border, padding: 14, gap: 8, flexDirection: 'row' }}>
        <Pressable
          onPress={onClose}
          style={{ flex: 1, backgroundColor: theme.surfaceElevated, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
        >
          <Text style={{ color: theme.textMuted, fontWeight: '700', fontSize: 14 }}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={confirm}
          disabled={busy}
          style={{ flex: 1.4, backgroundColor: theme.accent, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
        >
          {busy ? (
            <ActivityIndicator color={theme.bg} />
          ) : (
            <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
              {buttonLabel}
            </Text>
          )}
        </Pressable>
      </View>
      <CornerVine motif="cornerVineB" placement="topLeft" size={56} opacity={0.14} />
    </CenteredOverlay>
  );
}
