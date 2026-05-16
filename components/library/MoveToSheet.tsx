import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronLeft, ChevronRight, Library } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { listChildren, moveDeck, getDeckPath } from '@/db/queries';
import { CenteredOverlay } from './CenteredOverlay';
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
  /** When provided + with `moving`, this sheet performs the actual moveDeck. Omit for picker-only. */
  movingDeckId?: string;
  /** Preview info for the item being moved. Required when movingDeckId is set, for the header. */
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

  const goUp = () => {
    if (path.length <= 1) return;
    Haptics.selectionAsync();
    setCurrentParent(path[path.length - 2]?.id ?? null);
  };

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

  const disabledSet = new Set([...(movingDeckId ? [movingDeckId] : []), ...excludeIds]);
  const here = path[path.length - 1]?.name ?? 'Library';
  const sameAsCurrent = moving ? currentParent === moving.fromParentId : false;
  const buttonLabel = confirmLabel ?? (sameAsCurrent ? 'Already here' : `Move to ${here}`);

  return (
    <CenteredOverlay
      visible={visible}
      onDismiss={onClose}
      cardStyle={{ maxWidth: 380, maxHeight: '82%', paddingHorizontal: 0, paddingVertical: 0 }}
    >
      {moving && (
        <View style={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 14 }}>
          <Text
            style={{
              fontSize: 10,
              textTransform: 'uppercase',
              letterSpacing: 1.2,
              color: theme.textMuted,
              fontWeight: '700',
              marginBottom: 8,
            }}
          >
            Moving
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {moving.kind === 'folder' ? (
              <FolderShape color={moving.color} size={34} />
            ) : (
              <DeckShape color={moving.color} emoji={moving.emoji} size={26} />
            )}
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 17, color: theme.text }}
                numberOfLines={1}
              >
                {moving.name}
              </Text>
              <Text style={{ fontSize: 11.5, color: theme.textMuted, marginTop: 2 }} numberOfLines={1}>
                from {fromPath.join(' › ')}
              </Text>
            </View>
          </View>
        </View>
      )}

      <View style={{ borderTopWidth: moving ? 1 : 0, borderTopColor: theme.border }} />

      <View style={{ paddingHorizontal: 18, paddingTop: moving ? 12 : 18, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {path.length > 1 ? (
          <Pressable
            onPress={goUp}
            hitSlop={8}
            style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: theme.surfaceElevated, alignItems: 'center', justifyContent: 'center' }}
          >
            <ChevronLeft size={16} color={theme.text} strokeWidth={1.8} />
          </Pressable>
        ) : (
          <Library size={18} color={theme.accent} strokeWidth={1.8} />
        )}
        <Text
          style={{
            fontFamily: theme.fonts.serifSemiBold,
            fontSize: 17,
            color: theme.text,
            flex: 1,
          }}
          numberOfLines={1}
        >
          {here}
        </Text>
      </View>

      {loading ? (
        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
          <ActivityIndicator color={theme.accent} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 8 }}>
          {folders.length === 0 && (
            <View style={{ paddingVertical: 28, alignItems: 'center' }}>
              <Text style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center', maxWidth: 220 }}>
                No subfolders here. Use the button below to drop it in {here}.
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
          disabled={busy || sameAsCurrent}
          style={{
            flex: 1.4,
            backgroundColor: sameAsCurrent ? theme.surfaceElevated : theme.accent,
            borderRadius: 12,
            paddingVertical: 12,
            alignItems: 'center',
            opacity: sameAsCurrent ? 0.55 : 1,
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
      <CornerVine motif="cornerVineB" placement="topLeft" size={56} opacity={0.14} />
    </CenteredOverlay>
  );
}
