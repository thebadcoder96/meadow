import { useEffect, useState, useCallback } from 'react';
import { getDueCardsForDeck, getAllDueCards, updateCardSchedule, appendReview } from '@/db/queries';
import { applyRating, type RatingValue } from '@/lib/fsrs';
import type { Card } from '@/db/schema';

export interface StudySessionState {
  loading: boolean;
  queue: Card[];
  current: Card | null;
  index: number;
  total: number;
  done: boolean;
}

export function useStudySession(deckId: string) {
  const [queue, setQueue] = useState<Card[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const cards = deckId === 'all' ? await getAllDueCards() : await getDueCardsForDeck(deckId);
    setQueue(cards);
    setIndex(0);
    setLoading(false);
  }, [deckId]);

  useEffect(() => {
    load();
  }, [load]);

  const current = queue[index] ?? null;
  const done = !loading && index >= queue.length;

  const rate = useCallback(
    async (rating: RatingValue, extras?: { selectedIndex?: number; wasMarked?: boolean }) => {
      if (!current) return;
      const result = applyRating(current, rating);
      await updateCardSchedule(current.id, result.card);
      await appendReview({
        cardId: current.id,
        rating: result.review.rating,
        reviewedAt: result.review.reviewedAt,
        selectedIndex: extras?.selectedIndex ?? null,
        wasMarked: extras?.wasMarked ?? false,
      });
      setIndex((i) => i + 1);
    },
    [current],
  );

  return { loading, queue, current, index, total: queue.length, done, rate };
}
