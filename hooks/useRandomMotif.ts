import { useState } from 'react';
import type { BotanicalMotifKind } from '@/components/home/BotanicalMotif';

const RECENT_LIMIT = 2;
const recentByPool = new Map<string, BotanicalMotifKind[]>();

export function useRandomMotif(pool: BotanicalMotifKind[], poolKey?: string): BotanicalMotifKind {
  const [motif] = useState<BotanicalMotifKind>(() => {
    if (pool.length === 0) return 'sprig';
    const key = poolKey ?? pool.join(',');
    const recent = recentByPool.get(key) ?? [];
    const candidates = pool.filter((m) => !recent.includes(m));
    const fromList = candidates.length > 0 ? candidates : pool;
    const choice = fromList[Math.floor(Math.random() * fromList.length)]!;
    recentByPool.set(key, [choice, ...recent].slice(0, RECENT_LIMIT));
    return choice;
  });
  return motif;
}
