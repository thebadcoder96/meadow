import { useCallback, useState } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ChevronLeft, FileUp, FolderPlus } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { Breadcrumb } from '@/components/home/Breadcrumb';
import { LibraryList, type LibraryItem } from '@/components/home/LibraryList';
import { RowActionSheet } from '@/components/library/RowActionSheet';
import { MoveToSheet } from '@/components/library/MoveToSheet';
import { BotanicalMotif } from '@/components/home/BotanicalMotif';
import { CornerVine } from '@/components/library/CornerVine';
import { listChildren, getDeckPath, deleteDeck } from '@/db/queries';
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

  const renderHeader = () => (
    <View style={{ marginBottom: 6 }}>
      <Breadcrumb path={path} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 14 }}>
        <Text style={{ fontFamily: theme.fonts.serifSemiBold, fontSize: 30, lineHeight: 32, color: theme.text, flex: 1, marginRight: 12 }} numberOfLines={2}>
          {folderName}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={openImport}
            accessibilityLabel="Import deck"
            style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}
          >
            <FileUp size={16} color={theme.bg} strokeWidth={2} />
          </Pressable>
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
        { label: 'Move to…', onPress: () => setMoveTarget(actionTarget) },
        {
          label: 'Delete',
          destructive: true,
          onPress: async () => {
            await deleteDeck(actionTarget.id);
            refresh();
          },
        },
      ]
    : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 14, overflow: 'hidden' }}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, marginBottom: 6 }}>
          <ChevronLeft size={20} color={theme.text} />
          <Text style={{ color: theme.text, fontSize: 15, marginLeft: 2 }}>Back</Text>
        </Pressable>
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
      <Modal visible={!!moveTarget} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setMoveTarget(null)}>
        {moveTarget && (
          <MoveToSheet
            movingDeckId={moveTarget.id}
            excludeIds={[]}
            initialParentId={id ?? null}
            onClose={() => setMoveTarget(null)}
            onSelect={() => {
              setMoveTarget(null);
              refresh();
            }}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}
