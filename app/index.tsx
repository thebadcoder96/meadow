import { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { FileUp, FolderPlus } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { Header } from '@/components/home/Header';
import { VerseStrip } from '@/components/home/VerseStrip';
import { GardenCard, type TodayDeck } from '@/components/home/GardenCard';
import { BotanicalMotif } from '@/components/home/BotanicalMotif';
import { LibraryList, type LibraryItem } from '@/components/home/LibraryList';
import { RowActionSheet } from '@/components/library/RowActionSheet';
import { MoveToSheet } from '@/components/library/MoveToSheet';
import { listChildren, listDueDecks, deleteDeck, countDescendants } from '@/db/queries';
import { CornerVine } from '@/components/library/CornerVine';
import { ConfirmModal } from '@/components/library/ConfirmModal';
import { EditEntryOverlay } from '@/components/library/EditEntryOverlay';
import { AnyHref } from '@/lib/router';
import { useSettings } from '@/store/settings';

function startOfTodayMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

interface DueDeck extends TodayDeck {
  lastReviewedAt: number | null;
}

export default function Home() {
  const { theme } = useTheme();
  const router = useRouter();
  const showEncouragement = useSettings((s) => s.showEncouragement);
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [dueDecks, setDueDecks] = useState<DueDeck[]>([]);
  const [actionTarget, setActionTarget] = useState<LibraryItem | null>(null);
  const [moveTarget, setMoveTarget] = useState<LibraryItem | null>(null);
  const [editTarget, setEditTarget] = useState<LibraryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LibraryItem | null>(null);
  const [deleteCounts, setDeleteCounts] = useState<{ folders: number; decks: number; cards: number } | null>(null);

  const refresh = useCallback(async () => {
    const [children, due] = await Promise.all([listChildren(null), listDueDecks()]);
    setItems(
      children.map((r) => ({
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
    setDueDecks(
      due.map((d) => ({
        id: d.id,
        name: d.name,
        emoji: d.emoji ?? null,
        color: d.color,
        dueCount: Number(d.dueCount ?? 0),
        newCount: Number(d.newCount ?? 0),
        inProgress: false,
        crumb: d.crumb,
        lastReviewedAt: d.lastReviewedAt,
      })),
    );
  }, []);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const totalDue = dueDecks.reduce((s, d) => s + d.dueCount + d.newCount, 0);
  const totalNew = dueDecks.reduce((s, d) => s + d.newCount, 0);
  const totalReview = dueDecks.reduce((s, d) => s + d.dueCount, 0);
  const estimatedMinutes = totalDue > 0 ? Math.max(1, Math.round(totalDue * 0.5)) : 0;

  const todayDecks = useMemo<TodayDeck[]>(() => {
    const todayStart = startOfTodayMs();
    return [...dueDecks]
      .map((d) => ({ ...d, inProgress: d.lastReviewedAt != null && d.lastReviewedAt >= todayStart }))
      .sort((a, b) => {
        if (a.inProgress !== b.inProgress) return a.inProgress ? -1 : 1;
        if (a.inProgress && b.inProgress) return (b.lastReviewedAt ?? 0) - (a.lastReviewedAt ?? 0);
        return 0;
      });
  }, [dueDecks]);

  const openNewFolder = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/folder/new' as AnyHref);
  };

  const openImport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/import' as AnyHref);
  };

  const renderHeader = () => (
    <>
      <GardenCard
        totalDue={totalDue}
        newCount={totalNew}
        reviewCount={totalReview}
        estimatedMinutes={estimatedMinutes}
        todayDecks={todayDecks}
        deckCount={items.length}
      />
      {showEncouragement && <VerseStrip />}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 2 }}>
        <Text style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.3, color: theme.textMuted, fontWeight: '700' }}>
          Library
        </Text>
        {items.length > 0 && (
          <Pressable
            onPress={openNewFolder}
            accessibilityLabel="Create folder"
            style={{ backgroundColor: theme.accentSoft, minHeight: 38, borderRadius: 13, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <FolderPlus size={14} color={theme.accent} strokeWidth={2} />
            <Text style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>New folder</Text>
          </Pressable>
        )}
      </View>
    </>
  );

  const renderEmpty = () => (
    <View style={{ paddingVertical: 28, alignItems: 'center' }}>
      <BotanicalMotif kind="sunflower" size={86} opacity={0.95} />
      <Text style={{ color: theme.text, fontFamily: theme.fonts.serifSemiBold, fontSize: 24, textAlign: 'center', marginTop: 2, marginBottom: 6 }}>
        Start with a folder for this week.
      </Text>
      <Text style={{ color: theme.textMuted, textAlign: 'center', marginBottom: 18, lineHeight: 21, maxWidth: 292, fontSize: 13.5 }}>
        Make a folder, then import lecture decks into it.
      </Text>
      <Pressable
        onPress={openNewFolder}
        style={{ backgroundColor: theme.accent, paddingVertical: 12, paddingHorizontal: 22, borderRadius: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 7 }}
      >
        <FolderPlus size={15} color={theme.bg} />
        <Text style={{ color: theme.bg, fontWeight: '700', fontSize: 14 }}>New folder</Text>
      </Pressable>
      <Pressable
        onPress={openImport}
        style={{ backgroundColor: theme.accentSoft, paddingVertical: 11, paddingHorizontal: 18, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 7 }}
      >
        <FileUp size={15} color={theme.accent} strokeWidth={2} />
        <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 14 }}>Import from Claude</Text>
      </Pressable>
    </View>
  );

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
      <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 18, overflow: 'hidden' }}>
        <Header />
        <LibraryList
          parentId={null}
          items={items}
          onItemsChange={setItems}
          onRowAction={setActionTarget}
          ListHeaderComponent={renderHeader()}
          ListEmptyComponent={renderEmpty()}
        />
        <CornerVine motif="cornerVineA" size={64} opacity={0.16} />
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
            fromParentId: null,
          }}
          excludeIds={[]}
          initialParentId={null}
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
