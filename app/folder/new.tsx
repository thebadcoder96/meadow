import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NewFolderOverlay } from '@/components/library/NewFolderOverlay';
import { getDeck } from '@/db/queries';

export default function NewFolderRoute() {
  const { parentId } = useLocalSearchParams<{ parentId?: string }>();
  const router = useRouter();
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

  return (
    <NewFolderOverlay
      visible
      parentId={parentId ?? null}
      parentName={parentName}
      onClose={() => router.back()}
    />
  );
}
