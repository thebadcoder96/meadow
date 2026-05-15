import * as Crypto from 'expo-crypto';
import { eq, sql, asc, desc, and, lte, inArray } from 'drizzle-orm';
import { db } from './client';
import {
  decks,
  cards,
  reviews,
  type Deck,
  type NewDeck,
  type Card,
  type NewCard,
  type NewReview,
} from './schema';

export async function listDecks(): Promise<(Deck & { dueCount: number; newCount: number; lastReviewedAt: number | null })[]> {
  const now = Date.now();
  const deckRows = await db
    .select()
    .from(decks)
    .orderBy(asc(decks.sortIndex), desc(decks.updatedAt), desc(decks.createdAt));
  if (deckRows.length === 0) return [];

  const cardRows = await db
    .select({ deckId: cards.deckId, due: cards.due, state: cards.state, lastReview: cards.lastReview })
    .from(cards)
    .where(inArray(cards.deckId, deckRows.map((deck) => deck.id)));

  const counts = new Map<string, { dueCount: number; newCount: number; lastReviewedAt: number | null }>();
  for (const card of cardRows) {
    const state = Number(card.state);
    const due = Number(card.due);
    const lastReview = card.lastReview == null ? null : Number(card.lastReview);
    const current = counts.get(card.deckId) ?? { dueCount: 0, newCount: 0, lastReviewedAt: null };
    if (state === 0) current.newCount += 1;
    else if (due <= now) current.dueCount += 1;
    if (lastReview != null && (current.lastReviewedAt == null || lastReview > current.lastReviewedAt)) {
      current.lastReviewedAt = lastReview;
    }
    counts.set(card.deckId, current);
  }

  return deckRows.map((deck) => {
    const c = counts.get(deck.id);
    return {
      ...deck,
      dueCount: c?.dueCount ?? 0,
      newCount: c?.newCount ?? 0,
      lastReviewedAt: c?.lastReviewedAt ?? null,
    };
  });
}

export async function createDeck(
  input: Omit<NewDeck, 'id' | 'createdAt' | 'updatedAt' | 'sortIndex'>,
): Promise<string> {
  const id = Crypto.randomUUID();
  const now = Date.now();
  const minRow = await db.select({ min: sql<number | null>`MIN(${decks.sortIndex})` }).from(decks);
  const currentMin = minRow[0]?.min;
  const nextSortIndex = currentMin == null ? 0 : Number(currentMin) - 1;
  await db.insert(decks).values({ ...input, id, sortIndex: nextSortIndex, createdAt: now, updatedAt: now });
  return id;
}

export async function reorderDecks(orderedDeckIds: string[]): Promise<void> {
  if (orderedDeckIds.length === 0) return;
  const now = Date.now();
  await db.transaction(async (tx) => {
    for (let i = 0; i < orderedDeckIds.length; i += 1) {
      const id = orderedDeckIds[i]!;
      await tx.update(decks).set({ sortIndex: i, updatedAt: now }).where(eq(decks.id, id));
    }
  });
}

export async function getDeck(id: string): Promise<Deck | undefined> {
  const rows = await db.select().from(decks).where(eq(decks.id, id)).limit(1);
  return rows[0];
}

export async function deleteDeck(id: string): Promise<void> {
  const deckCards = await db.select({ id: cards.id }).from(cards).where(eq(cards.deckId, id));
  const cardIds = deckCards.map((card) => card.id);
  if (cardIds.length > 0) {
    await db.delete(reviews).where(inArray(reviews.cardId, cardIds));
    await db.delete(cards).where(eq(cards.deckId, id));
  }
  await db.delete(decks).where(eq(decks.id, id));
}

export async function createCard(
  input: Omit<
    NewCard,
    | 'id'
    | 'createdAt'
    | 'updatedAt'
    | 'due'
    | 'stability'
    | 'difficulty'
    | 'elapsedDays'
    | 'scheduledDays'
    | 'reps'
    | 'lapses'
    | 'learningSteps'
    | 'state'
  >,
): Promise<string> {
  const id = Crypto.randomUUID();
  const now = Date.now();
  await db.insert(cards).values({
    ...input,
    id,
    due: now,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    learningSteps: 0,
    state: 0, // new
    createdAt: now,
    updatedAt: now,
  });
  await db.update(decks).set({ updatedAt: now }).where(eq(decks.id, input.deckId));
  return id;
}

export async function listCardsInDeck(deckId: string): Promise<Card[]> {
  return db
    .select()
    .from(cards)
    .where(eq(cards.deckId, deckId))
    .orderBy(asc(cards.createdAt));
}

export async function getCardsForDeck(deckId: string, limit = 200): Promise<Card[]> {
  return db
    .select()
    .from(cards)
    .where(eq(cards.deckId, deckId))
    .orderBy(asc(cards.createdAt))
    .limit(limit);
}

export async function getDueCardsForDeck(deckId: string, limit = 100): Promise<Card[]> {
  const now = Date.now();
  return db
    .select()
    .from(cards)
    .where(and(eq(cards.deckId, deckId), lte(cards.due, now)))
    .orderBy(asc(cards.due))
    .limit(limit);
}

export async function getAllDueCards(limit = 200): Promise<Card[]> {
  const now = Date.now();
  return db.select().from(cards).where(lte(cards.due, now)).orderBy(asc(cards.due)).limit(limit);
}

export async function updateCardSchedule(
  cardId: string,
  patch: Partial<
    Pick<
      Card,
      | 'due'
      | 'stability'
      | 'difficulty'
      | 'elapsedDays'
      | 'scheduledDays'
      | 'reps'
      | 'lapses'
      | 'learningSteps'
      | 'state'
      | 'lastReview'
      | 'updatedAt'
      | 'markedForReview'
    >
  >,
): Promise<void> {
  await db
    .update(cards)
    .set({ ...patch, updatedAt: Date.now() })
    .where(eq(cards.id, cardId));
}

export async function appendReview(input: Omit<NewReview, 'id'>): Promise<void> {
  const id = Crypto.randomUUID();
  await db.insert(reviews).values({ ...input, id });
}

export async function getStuckCards(deckId: string, threshold = 3): Promise<Card[]> {
  return db
    .select()
    .from(cards)
    .where(and(eq(cards.deckId, deckId), sql`${cards.lapses} >= ${threshold}`))
    .orderBy(desc(cards.lapses))
    .limit(5);
}
