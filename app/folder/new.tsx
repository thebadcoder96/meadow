import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { NewFolderSheet } from '@/components/library/NewFolderSheet';
import { getDeck } from '@/db/queries';

export default function NewFolderRoute() {
  const { parentId } = useLocalSearchParams<{ parentId?: string }>();
  const [parentName, setParentName] = useState('Library');

  useEffect(() => {
    if (!parentId) {
      setParentName('Library');
      return;
    }
    (async () => {
      const deck = await getDeck(parentId);
      if (deck) setParentName(deck.name);
    })();
  }, [parentId]);

  return <NewFolderSheet parentId={parentId ?? null} parentName={parentName} />;
}
