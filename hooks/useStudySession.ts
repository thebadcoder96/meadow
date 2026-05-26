import { useEffect, useState, useCallback } from 'react';
import { getDueCardsForDeck, getAllDueCards, getCardsForDeck, updateCardSchedule, appendReview } from '@/db/queries';
import { Rating, applyRating, type RatingValue } from '@/lib/fsrs';
import type { Card } from '@/db/schema';

export interface StudySessionState {
  loading: boolean;
  queue: Card[];
  current: Card | null;
  index: number;
  total: number;
  done: boolean;
}

export interface SessionReview {
  card: Card;
  rating: RatingValue;
  selectedIndex?: number;
  wasMarked: boolean;
  wasMissed: boolean;
}

function shuffleCards(cards: Card[]): Card[] {
  const next = [...cards];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const item = next[i]!;
    next[i] = next[j]!;
    next[j] = item;
  }
  return next;
}

export function useStudySession(deckId: string, mode: 'due' | 'practice' = 'due') {
  const [queue, setQueue] = useState<Card[]>([]);
  const [reviewQueue, setReviewQueue] = useState<Card[] | null>(null);
  const [reviews, setReviews] = useState<SessionReview[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const cards = mode === 'practice' && deckId !== 'all'
      ? await getCardsForDeck(deckId)
      : deckId === 'all'
        ? await getAllDueCards()
        : await getDueCardsForDeck(deckId);
    setQueue(shuffleCards(cards));
    setReviewQueue(null);
    setReviews([]);
    setIndex(0);
    setLoading(false);
  }, [deckId, mode]);

  useEffect(() => {
    load();
  }, [load]);

  const activeQueue = reviewQueue ?? queue;
  const current = activeQueue[index] ?? null;
  const sessionDone = !loading && reviewQueue === null && index >= queue.length;
  const reviewDone = !loading && reviewQueue !== null && index >= activeQueue.length;
  const done = sessionDone || reviewDone;
  const missed = reviews.filter((review) => review.wasMissed);
  const marked = reviews.filter((review) => review.wasMarked);
  const hard = reviews.filter((review) => review.rating === Rating.Hard);

  const rate = useCallback(
    async (rating: RatingValue, extras?: { selectedIndex?: number; wasMarked?: boolean }) => {
      if (!current) return;

      const wasMarked = extras?.wasMarked ?? current.markedForReview ?? false;
      const wasMissed =
        rating === Rating.Again ||
        (current.type === 'mcq' && extras?.selectedIndex !== undefined && extras.selectedIndex !== current.correctIndex);

      if (reviewQueue || mode === 'practice') {
        setReviews((items) => [
          ...items,
          {
            card: current,
            rating,
            selectedIndex: extras?.selectedIndex,
            wasMarked,
            wasMissed,
          },
        ]);
        setIndex((i) => i + 1);
        return;
      }

      const result = applyRating(current, rating);

      await updateCardSchedule(current.id, {
        ...result.card,
        markedForReview: wasMarked,
      });
      await appendReview({
        cardId: current.id,
        rating: result.review.rating,
        reviewedAt: result.review.reviewedAt,
        selectedIndex: extras?.selectedIndex ?? null,
        wasMarked,
      });
      setReviews((items) => [
        ...items,
        {
          card: current,
          rating,
          selectedIndex: extras?.selectedIndex,
          wasMarked,
          wasMissed,
        },
      ]);
      setIndex((i) => i + 1);
    },
    [current, mode, reviewQueue],
  );

  const startReviewQueue = useCallback((kind: 'missed' | 'marked') => {
    const source = kind === 'missed' ? missed : marked;
    const unique = new Map<string, Card>();
    source.forEach((item) => unique.set(item.card.id, item.card));
    setReviewQueue(shuffleCards([...unique.values()]));
    setIndex(0);
  }, [marked, missed]);

  const finishReviewQueue = useCallback(() => {
    setReviewQueue(null);
    setIndex(queue.length);
  }, [queue.length]);

  return {
    loading,
    queue: activeQueue,
    originalTotal: queue.length,
    current,
    index,
    total: activeQueue.length,
    done,
    sessionDone,
    reviewDone,
    reviewing: reviewQueue !== null,
    reviews,
    missed,
    marked,
    hard,
    mode,
    rate,
    startReviewQueue,
    finishReviewQueue,
  };
}
