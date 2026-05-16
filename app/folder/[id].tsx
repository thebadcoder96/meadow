import { useCallback, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ChevronLeft, FileUp, FolderPlus } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { Breadcrumb } from '@/components/home/Breadcrumb';
import { LibraryList, type LibraryItem } from '@/components/home/LibraryList';
import { RowActionSheet } from '@/components/library/RowActionSheet';
import { MoveToSheet } from '@/components/library/MoveToSheet';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import { EditEntryOverlay } from '@/components/library/EditEntryOverlay';
import { BotanicalMotif } from '@/components/home/BotanicalMotif';
import { CornerVine } from '@/components/library/CornerVine';
import { listChildren, getDeckPath, deleteDeck, countDescendants } from '@/db/queries';
import { AnyHref } from '@/lib/router';

export default function FolderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [path, setPath] = useState<{ id: string | null; name: string }[]>([]);
  const [folderName, setFolderName] = useState('Folder');
  const [actionTarget, setActionTarget] = useState<LibraryItem | null>(null);
  const [moveTarget, setMoveTarget] = useState<LibraryItem | null>(null);
  const [editTarget, setEditTarget] = useState<LibraryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LibraryItem | null>(null);
  const [deleteCounts, setDeleteCounts] = useState<{ folders: number; decks: number; cards: number } | null>(null);

  const refresh = useCallback(async () => {
    if (!id) return;
    const rows = await listChildren(id);
    setItems(
      rows.map((r) => ({
        id: r.id,
        name: r.name,
        color: r.color,
        emoji: r.emoji ?? null,
        kind: r.kind,
        dueCount: Number(r.dueCount ?? 0),
        newCount: Number(r.newCount ?? 0),
        childCount: Number(r.childCount ?? 0),
      })),
    );
    const chain = await getDeckPath(id);
    setPath([{ id: null, name: 'Library' }, ...chain.slice(0, -1).map((c) => ({ id: c.id as string | null, name: c.name }))]);
    setFolderName(chain[chain.length - 1]?.name ?? 'Folder');
  }, [id]);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const openNewFolder = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/folder/new?parentId=${id}` as AnyHref);
  };

  const openImport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/import?parentId=${id}` as AnyHref);
  };

  const requestDelete = async (target: LibraryItem) => {
    const counts = await countDescendants(target.id);
    setDeleteCounts(counts);
    setDeleteTarget(target);
  };

  const performDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setDeleteTarget(null);
    setDeleteCounts(null);
    await deleteDeck(targetId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    refresh();
  };

  const renderHeader = () => (
    <View style={{ marginBottom: 6 }}>
      <Breadcrumb path={path} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 }}>
        <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 30, lineHeight: 32, color: theme.text, flex: 1, marginRight: 12 }} numberOfLines={2}>
          {folderName}
        </Text>
        <Pressable
          onPress={openNewFolder}
          accessibilityLabel="Create folder"
          style={{ backgroundColor: theme.accentSoft, minHeight: 38, borderRadius: 13, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 5 }}
        >
          <FolderPlus size={14} color={theme.accent} strokeWidth={2} />
          <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>New folder</Text>
        </Pressable>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={{ paddingVertical: 36, alignItems: 'center' }}>
      <BotanicalMotif kind="sprig" size={72} opacity={0.95} />
      <Text style={{ color: theme.text, fontFamily: theme.fonts.serifSemiBold, fontSize: 20, marginTop: 6, marginBottom: 14 }}>
        No decks here yet.
      </Text>
      <Pressable
        onPress={openImport}
        style={{ backgroundColor: theme.accent, paddingVertical: 11, paddingHorizontal: 20, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 }}
      >
        <FileUp size={15} color={theme.bg} />
        <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>Import deck</Text>
      </Pressable>
      <Pressable
        onPress={openNewFolder}
        style={{ backgroundColor: theme.accentSoft, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 }}
      >
        <FolderPlus size={14} color={theme.accent} />
        <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 13 }}>New folder</Text>
      </Pressable>
    </View>
  );

  const actions = actionTarget
    ? [
        { label: 'Edit', onPress: () => setEditTarget(actionTarget) },
        { label: 'Move to…', onPress: () => setMoveTarget(actionTarget) },
        {
          label: 'Delete',
          destructive: true,
          onPress: () => requestDelete(actionTarget),
        },
      ]
    : [];

  const deleteBody = (() => {
    if (!deleteTarget) return '';
    if (deleteTarget.kind === 'folder') {
      const parts: string[] = [];
      if (deleteCounts) {
        if (deleteCounts.folders > 0) parts.push(`${deleteCounts.folders} ${deleteCounts.folders === 1 ? 'subfolder' : 'subfolders'}`);
        if (deleteCounts.decks > 0) parts.push(`${deleteCounts.decks} ${deleteCounts.decks === 1 ? 'deck' : 'decks'}`);
        if (deleteCounts.cards > 0) parts.push(`${deleteCounts.cards} ${deleteCounts.cards === 1 ? 'card' : 'cards'}`);
      }
      if (parts.length === 0) return "This folder is empty. This can't be undone.";
      return `Will also delete ${parts.join(', ')} inside it. This can't be undone.`;
    }
    return "All cards and review history will be removed. This can't be undone.";
  })();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 14, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 8 }}>
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Back"
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              backgroundColor: theme.surfaceElevated,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={20} color={theme.text} strokeWidth={1.8} />
          </Pressable>
          <Pressable
            onPress={openImport}
            accessibilityLabel="Import deck"
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              backgroundColor: theme.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FileUp size={16} color={theme.bg} strokeWidth={2} />
          </Pressable>
        </View>
        <LibraryList
          parentId={id ?? null}
          items={items}
          onItemsChange={setItems}
          onRowAction={setActionTarget}
          ListHeaderComponent={renderHeader()}
          ListEmptyComponent={renderEmpty()}
        />
        <CornerVine motif="cornerVineB" size={64} opacity={0.16} />
      </View>
      <RowActionSheet
        visible={!!actionTarget}
        kind={actionTarget?.kind ?? 'deck'}
        name={actionTarget?.name ?? ''}
        color={actionTarget?.color ?? '#55785D'}
        emoji={actionTarget?.emoji ?? null}
        actions={actions}
        onClose={() => setActionTarget(null)}
      />
      {moveTarget && (
        <MoveToSheet
          visible
          movingDeckId={moveTarget.id}
          moving={{
            kind: moveTarget.kind,
            name: moveTarget.name,
            color: moveTarget.color,
            emoji: moveTarget.emoji,
            fromParentId: id ?? null,
          }}
          excludeIds={[]}
          initialParentId={id ?? null}
          onClose={() => setMoveTarget(null)}
          onSelect={() => {
            setMoveTarget(null);
            refresh();
          }}
        />
      )}
      {editTarget && (
        <EditEntryOverlay
          visible
          id={editTarget.id}
          kind={editTarget.kind}
          initialName={editTarget.name}
          initialColor={editTarget.color}
          initialEmoji={editTarget.emoji}
          onClose={() => setEditTarget(null)}
          onSaved={() => {
            setEditTarget(null);
            refresh();
          }}
        />
      )}
      <ConfirmModal
        visible={!!deleteTarget}
        title={deleteTarget ? `Delete "${deleteTarget.name}"?` : ''}
        body={deleteBody}
        motif={deleteTarget?.kind === 'folder' ? 'fallingLeaves' : 'leavingPetal'}
        circleTone="destructive"
        layout="stacked"
        cornerMotif="cornerFern"
        buttons={[
          { label: 'Cancel', variant: 'cancel', onPress: () => { setDeleteTarget(null); setDeleteCounts(null); } },
          { label: deleteTarget?.kind === 'folder' ? 'Delete folder' : 'Delete deck', variant: 'destructive', onPress: performDelete },
        ]}
        onDismiss={() => { setDeleteTarget(null); setDeleteCounts(null); }}
      />
    </SafeAreaView>
  );
}
