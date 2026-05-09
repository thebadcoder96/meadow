import * as Crypto from 'expo-crypto';
import { eq, sql, asc, desc, and, lte } from 'drizzle-orm';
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

export async function listDecks(): Promise<Array<Deck & { dueCount: number; newCount: number }>> {
  const now = Date.now();
  const rows = await db
    .select({
      deck: decks,
      dueCount: sql<number>`(SELECT COUNT(*) FROM ${cards} WHERE ${cards.deckId} = ${decks.id} AND ${cards.due} <= ${now} AND ${cards.state} != 0)`.as('due'),
      newCount: sql<number>`(SELECT COUNT(*) FROM ${cards} WHERE ${cards.deckId} = ${decks.id} AND ${cards.state} = 0)`.as('new'),
    })
    .from(decks)
    .orderBy(asc(decks.name));
  return rows.map((r) => ({ ...r.deck, dueCount: r.dueCount, newCount: r.newCount }));
}

export async function createDeck(
  input: Omit<NewDeck, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = Crypto.randomUUID();
  const now = Date.now();
  await db.insert(decks).values({ ...input, id, createdAt: now, updatedAt: now });
  return id;
}

export async function getDeck(id: string): Promise<Deck | undefined> {
  const rows = await db.select().from(decks).where(eq(decks.id, id)).limit(1);
  return rows[0];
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
  return id;
}

export async function listCardsInDeck(deckId: string): Promise<Card[]> {
  return db
    .select()
    .from(cards)
    .where(eq(cards.deckId, deckId))
    .orderBy(asc(cards.createdAt));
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
