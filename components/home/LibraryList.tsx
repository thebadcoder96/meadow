import { useCallback } from 'react';
import DraggableFlatList, { ScaleDecorator, type RenderItemParams } from 'react-native-draggable-flatlist';
import * as Haptics from 'expo-haptics';
import { DeckRow } from './DeckRow';
import { FolderRow } from './FolderRow';
import { reorderDecks } from '@/db/queries';

export interface LibraryItem {
  id: string;
  name: string;
  color: string;
  emoji: string | null;
  kind: 'deck' | 'folder';
  dueCount: number;
  newCount: number;
  childCount: number;
}

interface Props {
  parentId: string | null;
  items: LibraryItem[];
  onItemsChange: (items: LibraryItem[]) => void;
  onRowAction: (item: LibraryItem) => void;
  ListHeaderComponent?: React.ReactElement;
  ListEmptyComponent?: React.ReactElement;
}

export function LibraryList({
  parentId,
  items,
  onItemsChange,
  onRowAction,
  ListHeaderComponent,
  ListEmptyComponent,
}: Props) {
  const onDragEnd = useCallback(
    async ({ data }: { data: LibraryItem[] }) => {
      onItemsChange(data);
      await reorderDecks(data.map((i) => i.id), parentId);
    },
    [parentId, onItemsChange],
  );

  const renderItem = useCallback(
    ({ item, drag, isActive }: RenderItemParams<LibraryItem>) => (
      <ScaleDecorator>
        {item.kind === 'folder' ? (
          <FolderRow
            id={item.id}
            name={item.name}
            color={item.color}
            childCount={item.childCount}
            dueCount={item.dueCount}
            onLongPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              drag();
            }}
            isDragActive={isActive}
            onOverflow={() => onRowAction(item)}
          />
        ) : (
          <DeckRow
            id={item.id}
            name={item.name}
            emoji={item.emoji}
            color={item.color}
            dueCount={item.dueCount}
            newCount={item.newCount}
            onLongPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              drag();
            }}
            isDragActive={isActive}
            onOverflow={() => onRowAction(item)}
          />
        )}
      </ScaleDecorator>
    ),
    [onRowAction],
  );

  return (
    <DraggableFlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      onDragEnd={onDragEnd}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      contentContainerStyle={{ paddingBottom: 42 }}
      showsVerticalScrollIndicator={false}
      activationDistance={12}
    />
  );
}
