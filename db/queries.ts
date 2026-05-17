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
  input: Omit<NewDeck, 'id' | 'createdAt' | 'updatedAt' | 'sortIndex'> & { kind?: 'deck' | 'folder' },
): Promise<string> {
  const id = Crypto.randomUUID();
  const now = Date.now();
  const parentId = input.parentId ?? null;
  const minRow = await db
    .select({ min: sql<number | null>`MIN(${decks.sortIndex})` })
    .from(decks)
    .where(parentId == null ? sql`${decks.parentId} IS NULL` : eq(decks.parentId, parentId));
  const currentMin = minRow[0]?.min;
  const nextSortIndex = currentMin == null ? 0 : Number(currentMin) - 1;
  await db.insert(decks).values({
    ...input,
    id,
    sortIndex: nextSortIndex,
    kind: input.kind ?? 'deck',
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function reorderDecks(orderedDeckIds: string[], parentId: string | null = null): Promise<void> {
  if (orderedDeckIds.length === 0) return;
  const now = Date.now();
  await db.transaction(async (tx) => {
    for (let i = 0; i < orderedDeckIds.length; i += 1) {
      const id = orderedDeckIds[i]!;
      await tx
        .update(decks)
        .set({ sortIndex: i, updatedAt: now })
        .where(parentId == null
          ? and(eq(decks.id, id), sql`${decks.parentId} IS NULL`)
          : and(eq(decks.id, id), eq(decks.parentId, parentId)));
    }
  });
}

export async function rescueOrphans(): Promise<void> {
  const allDecks = await db.select({ id: decks.id, parentId: decks.parentId }).from(decks);
  const ids = new Set(allDecks.map((d) => d.id));
  const orphanIds = allDecks
    .filter((d) => d.parentId != null && !ids.has(d.parentId))
    .map((d) => d.id);
  if (orphanIds.length === 0) return;
  await db
    .update(decks)
    .set({ parentId: null, updatedAt: Date.now() })
    .where(inArray(decks.id, orphanIds));
}

export async function listChildren(
  parentId: string | null,
): Promise<(Deck & { dueCount: number; newCount: number; lastReviewedAt: number | null; childCount: number })[]> {
  if (parentId == null) await rescueOrphans();
  const now = Date.now();
  const deckRows = await db
    .select()
    .from(decks)
    .where(parentId == null ? sql`${decks.parentId} IS NULL` : eq(decks.parentId, parentId))
    .orderBy(asc(decks.sortIndex), desc(decks.updatedAt), desc(decks.createdAt));
  if (deckRows.length === 0) return [];

  const cardRows = await db
    .select({ deckId: cards.deckId, due: cards.due, state: cards.state, lastReview: cards.lastReview })
    .from(cards)
    .where(inArray(cards.deckId, deckRows.map((d) => d.id)));

  const childRows = await db
    .select({ parentId: decks.parentId, id: decks.id })
    .from(decks)
    .where(inArray(decks.parentId, deckRows.map((d) => d.id)));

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

  const childCounts = new Map<string, number>();
  for (const c of childRows) {
    if (!c.parentId) continue;
    childCounts.set(c.parentId, (childCounts.get(c.parentId) ?? 0) + 1);
  }

  return deckRows.map((deck) => {
    const c = counts.get(deck.id);
    return {
      ...deck,
      dueCount: c?.dueCount ?? 0,
      newCount: c?.newCount ?? 0,
      lastReviewedAt: c?.lastReviewedAt ?? null,
      childCount: childCounts.get(deck.id) ?? 0,
    };
  });
}

export async function listDueDecks(): Promise<(Deck & { dueCount: number; newCount: number; lastReviewedAt: number | null; crumb: string[] })[]> {
  await rescueOrphans();
  const now = Date.now();
  const allDecks = await db.select().from(decks);
  const byId = new Map(allDecks.map((d) => [d.id, d] as const));
  const leafDecks = allDecks.filter((d) => d.kind === 'deck');
  if (leafDecks.length === 0) return [];

  const cardRows = await db
    .select({ deckId: cards.deckId, due: cards.due, state: cards.state, lastReview: cards.lastReview })
    .from(cards)
    .where(inArray(cards.deckId, leafDecks.map((d) => d.id)));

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

  const buildCrumb = (id: string | null): string[] => {
    const crumb: string[] = [];
    let walker = id ? byId.get(id) : undefined;
    while (walker) {
      crumb.unshift(walker.name);
      walker = walker.parentId ? byId.get(walker.parentId) : undefined;
    }
    return crumb;
  };

  return leafDecks
    .map((deck) => {
      const c = counts.get(deck.id) ?? { dueCount: 0, newCount: 0, lastReviewedAt: null };
      return { ...deck, ...c, crumb: buildCrumb(deck.parentId) };
    })
    .filter((d) => d.dueCount + d.newCount > 0);
}

export async function getDeckPath(id: string): Promise<{ id: string; name: string }[]> {
  const allDecks = await db.select().from(decks);
  const byId = new Map(allDecks.map((d) => [d.id, d] as const));
  const path: { id: string; name: string }[] = [];
  let current = byId.get(id);
  while (current) {
    path.unshift({ id: current.id, name: current.name });
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return path;
}

export async function updateDeck(
  id: string,
  patch: { name?: string; color?: string; emoji?: string | null },
): Promise<void> {
  const set: Record<string, unknown> = { updatedAt: Date.now() };
  if (patch.name !== undefined) set.name = patch.name;
  if (patch.color !== undefined) set.color = patch.color;
  if (patch.emoji !== undefined) set.emoji = patch.emoji;
  await db.update(decks).set(set).where(eq(decks.id, id));
}

export async function moveDeck(id: string, newParentId: string | null): Promise<void> {
  if (newParentId === id) throw new Error('Cannot move a deck into itself (cycle).');
  const allDecks = await db.select().from(decks);
  const byId = new Map(allDecks.map((d) => [d.id, d] as const));
  if (newParentId != null) {
    let walker: string | null | undefined = newParentId;
    while (walker) {
      if (walker === id) throw new Error('Cannot move a folder into its own descendant (loop).');
      walker = byId.get(walker)?.parentId ?? null;
    }
  }
  let maxSibling = -1;
  for (const d of allDecks) {
    if ((d.parentId ?? null) === newParentId && d.id !== id && d.sortIndex > maxSibling) {
      maxSibling = d.sortIndex;
    }
  }
  await db
    .update(decks)
    .set({ parentId: newParentId, sortIndex: maxSibling + 1, updatedAt: Date.now() })
    .where(eq(decks.id, id));
}

export async function getDeck(id: string): Promise<Deck | undefined> {
  const rows = await db.select().from(decks).where(eq(decks.id, id)).limit(1);
  return rows[0];
}

export async function deleteDeck(id: string): Promise<void> {
  const allDecks = await db.select({ id: decks.id, parentId: decks.parentId }).from(decks);
  const childrenByParent = new Map<string, string[]>();
  for (const d of allDecks) {
    if (!d.parentId) continue;
    const arr = childrenByParent.get(d.parentId) ?? [];
    arr.push(d.id);
    childrenByParent.set(d.parentId, arr);
  }
  const toDelete: string[] = [];
  const walk = (rootId: string) => {
    toDelete.push(rootId);
    for (const childId of childrenByParent.get(rootId) ?? []) walk(childId);
  };
  walk(id);

  const deckCards = await db.select({ id: cards.id }).from(cards).where(inArray(cards.deckId, toDelete));
  const cardIds = deckCards.map((card) => card.id);
  if (cardIds.length > 0) {
    await db.delete(reviews).where(inArray(reviews.cardId, cardIds));
    await db.delete(cards).where(inArray(cards.deckId, toDelete));
  }
  await db.delete(decks).where(inArray(decks.id, toDelete));
}

export async function countDescendants(id: string): Promise<{ folders: number; decks: number; cards: number }> {
  const allDecks = await db.select({ id: decks.id, parentId: decks.parentId, kind: decks.kind }).from(decks);
  const childrenByParent = new Map<string, typeof allDecks>();
  for (const d of allDecks) {
    if (!d.parentId) continue;
    const arr = childrenByParent.get(d.parentId) ?? [];
    arr.push(d);
    childrenByParent.set(d.parentId, arr);
  }
  let folders = 0;
  let deckCount = 0;
  const descendantIds: string[] = [];
  const walk = (rootId: string) => {
    for (const child of childrenByParent.get(rootId) ?? []) {
      if (child.kind === 'folder') folders += 1;
      else deckCount += 1;
      descendantIds.push(child.id);
      walk(child.id);
    }
  };
  walk(id);
  if (descendantIds.length === 0) return { folders, decks: deckCount, cards: 0 };
  const cardRows = await db.select({ id: cards.id }).from(cards).where(inArray(cards.deckId, descendantIds));
  return { folders, decks: deckCount, cards: cardRows.length };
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
  const target = await db.select({ kind: decks.kind }).from(decks).where(eq(decks.id, input.deckId)).limit(1);
  if (target[0]?.kind === 'folder') throw new Error('Cannot add a card to a folder.');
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
