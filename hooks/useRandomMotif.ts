import { useState } from 'react';
import type { BotanicalMotifKind } from '@/components/home/BotanicalMotif';

export function useRandomMotif(pool: BotanicalMotifKind[]): BotanicalMotifKind {
  const [motif] = useState<BotanicalMotifKind>(() => {
    if (pool.length === 0) return 'sprig';
    return pool[Math.floor(Math.random() * pool.length)]!;
  });
  return motif;
}
