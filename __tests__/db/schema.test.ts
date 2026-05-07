import type { Deck, NewDeck, Card, NewCard, Review, NewReview } from '@/db/schema';

describe('db schema types', () => {
  test('NewCard requires the right shape', () => {
    const sample: NewCard = {
      id: 'x',
      deckId: 'd',
      type: 'basic',
      front: 'Q',
      back: 'A',
      due: 0,
      stability: 0,
      difficulty: 0,
      elapsedDays: 0,
      scheduledDays: 0,
      reps: 0,
      lapses: 0,
      state: 0,
      createdAt: 0,
      updatedAt: 0,
    };
    expect(sample.type).toBe('basic');
  });

  test('Deck row includes color', () => {
    const sample: NewDeck = {
      id: 'x',
      name: 'Test',
      color: '#7A9A7E',
      createdAt: 0,
      updatedAt: 0,
    };
    expect(sample.color).toBe('#7A9A7E');
  });

  test('Review accepts missReason enum', () => {
    const sample: NewReview = {
      id: 'r',
      cardId: 'c',
      rating: 3,
      reviewedAt: 0,
      missReason: 'misread',
    };
    expect(sample.missReason).toBe('misread');
  });
});
