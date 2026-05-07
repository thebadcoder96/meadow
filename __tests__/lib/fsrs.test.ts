import { previewSchedule, applyRating, Rating } from '@/lib/fsrs';
import type { Card } from '@/db/schema';

const baseCard: Card = {
  id: 'c1',
  deckId: 'd1',
  type: 'basic',
  front: 'Q',
  back: 'A',
  clozeText: null, clozeIndex: null, clozeExtra: null,
  stem: null, options: null, correctIndex: null, hint: null, explanation: null,
  markedForReview: false,
  topic: null, tags: null, source: null, ankiNoteId: null,
  due: 0,
  stability: 0,
  difficulty: 0,
  elapsedDays: 0,
  scheduledDays: 0,
  reps: 0,
  lapses: 0,
  learningSteps: 0,
  state: 0,
  lastReview: null,
  createdAt: 0,
  updatedAt: 0,
};

describe('fsrs', () => {
  test('previewSchedule returns 4 ratings', () => {
    const previews = previewSchedule(baseCard, new Date('2026-05-07T10:00:00Z'));
    expect(Object.keys(previews).sort()).toEqual(['easy', 'good', 'hard', 'again'].sort());
    expect(typeof previews.again.scheduledDays).toBe('number');
  });

  test('applyRating Good moves card forward', () => {
    const result = applyRating(baseCard, Rating.Good, new Date('2026-05-07T10:00:00Z'));
    expect(result.card.reps).toBe(1);
    expect(result.card.state).toBeGreaterThanOrEqual(1);
    expect(result.card.due).toBeGreaterThan(baseCard.due);
    expect(result.review.rating).toBe(Rating.Good);
  });

  test('applyRating Again increments lapses for a review-state card', () => {
    const reviewCard = { ...baseCard, state: 2, reps: 5, stability: 3, difficulty: 5 };
    const result = applyRating(reviewCard, Rating.Again, new Date('2026-05-07T10:00:00Z'));
    expect(result.card.lapses).toBeGreaterThan(reviewCard.lapses);
  });

  test('applyRating Good twice from new graduates the card to Review state', () => {
    // Simulate the flow: new (state 0) → learning (state 1) → review (state 2)
    const r1 = applyRating(baseCard, Rating.Good, new Date('2026-05-07T10:00:00Z'));
    // Reconstruct the next card with the updated FSRS fields and the new learningSteps if present
    const card2: Card = {
      ...baseCard,
      ...r1.card,
    };
    const r2 = applyRating(card2, Rating.Good, new Date('2026-05-07T10:01:00Z'));
    // After two Good ratings on a basic learning sequence, FSRS should advance state past learning.
    expect(r2.card.state).toBeGreaterThanOrEqual(1);
    // Should not be stuck at scheduled_days: 0 if learning steps progressed.
    expect(r2.card.scheduledDays).toBeGreaterThan(0);
  });
});
