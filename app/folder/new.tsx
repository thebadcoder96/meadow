import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NewFolderOverlay } from '@/components/library/NewFolderOverlay';
import { getDeckPath } from '@/db/queries';

export default function NewFolderRoute() {
  const { parentId } = useLocalSearchParams<{ parentId?: string }>();
  const router = useRouter();
  const [parentPath, setParentPath] = useState<string[]>(['Library']);

  useEffect(() => {
    if (!parentId) {
      setParentPath(['Library']);
      return;
    }
    (async () => {
      const chain = await getDeckPath(parentId);
      setParentPath(['Library', ...chain.map((c) => c.name)]);
    })();
  }, [parentId]);

  return (
    <NewFolderOverlay
      visible
      parentId={parentId ?? null}
      parentPath={parentPath}
      onClose={() => router.back()}
    />
  );
}
