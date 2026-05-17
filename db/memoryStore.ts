import * as Crypto from 'expo-crypto';
import type { Card, Deck, NewCard, NewDeck, NewReview, Review } from './schema';

const decks = new Map<string, Deck>();
const cards = new Map<string, Card>();
const reviews = new Map<string, Review>();
const settings = new Map<string, string>();

export function __resetMemoryForTests() {
  decks.clear();
  cards.clear();
  reviews.clear();
  settings.clear();
}

export function readMemorySetting(key: string): string | undefined {
  return settings.get(key);
}

export function writeMemorySetting(key: string, value: string) {
  settings.set(key, value);
}

export function listMemoryDecks(): (Deck & { dueCount: number; newCount: number; lastReviewedAt: number | null })[] {
  const now = Date.now();
  return [...decks.values()]
    .sort(
      (a, b) =>
        a.sortIndex - b.sortIndex ||
        b.updatedAt - a.updatedAt ||
        b.createdAt - a.createdAt,
    )
    .map((deck) => {
      const deckCards = [...cards.values()].filter((card) => card.deckId === deck.id);
      let lastReviewedAt: number | null = null;
      for (const card of deckCards) {
        if (card.lastReview != null && (lastReviewedAt == null || card.lastReview > lastReviewedAt)) {
          lastReviewedAt = card.lastReview;
        }
      }
      return {
        ...deck,
        dueCount: deckCards.filter((card) => Number(card.due) <= now && Number(card.state) !== 0).length,
        newCount: deckCards.filter((card) => Number(card.state) === 0).length,
        lastReviewedAt,
      };
    });
}

export function rescueMemoryOrphans(): void {
  const ids = new Set([...decks.values()].map((d) => d.id));
  for (const d of decks.values()) {
    if (d.parentId != null && !ids.has(d.parentId)) {
      decks.set(d.id, { ...d, parentId: null, updatedAt: Date.now() });
    }
  }
}

export function listMemoryChildren(
  parentId: string | null,
): (Deck & { dueCount: number; newCount: number; lastReviewedAt: number | null; childCount: number })[] {
  if (parentId == null) rescueMemoryOrphans();
  const now = Date.now();
  return [...decks.values()]
    .filter((d) => (d.parentId ?? null) === parentId)
    .sort(
      (a, b) =>
        a.sortIndex - b.sortIndex ||
        b.updatedAt - a.updatedAt ||
        b.createdAt - a.createdAt,
    )
    .map((deck) => {
      const deckCards = [...cards.values()].filter((card) => card.deckId === deck.id);
      let lastReviewedAt: number | null = null;
      for (const card of deckCards) {
        if (card.lastReview != null && (lastReviewedAt == null || card.lastReview > lastReviewedAt)) {
          lastReviewedAt = card.lastReview;
        }
      }
      const childCount = [...decks.values()].filter((d) => d.parentId === deck.id).length;
      return {
        ...deck,
        dueCount: deckCards.filter((c) => Number(c.due) <= now && Number(c.state) !== 0).length,
        newCount: deckCards.filter((c) => Number(c.state) === 0).length,
        lastReviewedAt,
        childCount,
      };
    });
}

export function createMemoryDeck(
  input: Omit<NewDeck, 'id' | 'createdAt' | 'updatedAt' | 'sortIndex'> & { kind?: 'deck' | 'folder' },
): string {
  const id = Crypto.randomUUID();
  const now = Date.now();
  let nextSortIndex = 0;
  const siblings = [...decks.values()].filter((d) => (d.parentId ?? null) === (input.parentId ?? null));
  for (const deck of siblings) {
    if (deck.sortIndex < nextSortIndex) nextSortIndex = deck.sortIndex;
  }
  if (siblings.length > 0) nextSortIndex -= 1;
  decks.set(id, {
    id,
    name: input.name,
    description: input.description ?? null,
    color: input.color,
    emoji: input.emoji ?? null,
    parentId: input.parentId ?? null,
    ankiDeckId: input.ankiDeckId ?? null,
    nbmeTimerSeconds: input.nbmeTimerSeconds ?? null,
    sortIndex: nextSortIndex,
    kind: input.kind ?? 'deck',
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export function listMemoryDueDecks(): (Deck & {
  dueCount: number;
  newCount: number;
  lastReviewedAt: number | null;
  crumb: string[];
})[] {
  rescueMemoryOrphans();
  const now = Date.now();
  const allDecks = [...decks.values()];
  return allDecks
    .filter((d) => d.kind === 'deck')
    .map((deck) => {
      const deckCards = [...cards.values()].filter((c) => c.deckId === deck.id);
      let lastReviewedAt: number | null = null;
      for (const c of deckCards) {
        if (c.lastReview != null && (lastReviewedAt == null || c.lastReview > lastReviewedAt)) {
          lastReviewedAt = c.lastReview;
        }
      }
      const dueCount = deckCards.filter((c) => Number(c.due) <= now && Number(c.state) !== 0).length;
      const newCount = deckCards.filter((c) => Number(c.state) === 0).length;
      const crumb: string[] = [];
      let parent = deck.parentId ? decks.get(deck.parentId) : undefined;
      while (parent) {
        crumb.unshift(parent.name);
        parent = parent.parentId ? decks.get(parent.parentId) : undefined;
      }
      return { ...deck, dueCount, newCount, lastReviewedAt, crumb };
    })
    .filter((d) => d.dueCount + d.newCount > 0);
}

export function updateMemoryDeck(
  id: string,
  patch: { name?: string; color?: string; emoji?: string | null },
): void {
  const deck = decks.get(id);
  if (!deck) return;
  decks.set(id, {
    ...deck,
    name: patch.name ?? deck.name,
    color: patch.color ?? deck.color,
    emoji: patch.emoji === undefined ? deck.emoji : patch.emoji,
    updatedAt: Date.now(),
  });
}

export function moveMemoryDeck(id: string, newParentId: string | null): void {
  const deck = decks.get(id);
  if (!deck) return;

  if (newParentId === id) throw new Error('Cannot move a deck into itself (cycle).');

  if (newParentId != null) {
    let walker: string | null | undefined = newParentId;
    while (walker) {
      if (walker === id) throw new Error('Cannot move a folder into its own descendant (loop).');
      const next: Deck | undefined = decks.get(walker);
      walker = next?.parentId ?? null;
    }
  }

  let maxSibling = -1;
  for (const d of decks.values()) {
    if ((d.parentId ?? null) === newParentId && d.id !== id) {
      if (d.sortIndex > maxSibling) maxSibling = d.sortIndex;
    }
  }

  decks.set(id, {
    ...deck,
    parentId: newParentId,
    sortIndex: maxSibling + 1,
    updatedAt: Date.now(),
  });
}

export function getMemoryDeckPath(id: string): { id: string; name: string }[] {
  const path: { id: string; name: string }[] = [];
  let current = decks.get(id);
  while (current) {
    path.unshift({ id: current.id, name: current.name });
    current = current.parentId ? decks.get(current.parentId) : undefined;
  }
  return path;
}

export function reorderMemoryDecks(orderedDeckIds: string[], parentId: string | null = null): void {
  const now = Date.now();
  for (let i = 0; i < orderedDeckIds.length; i += 1) {
    const id = orderedDeckIds[i]!;
    const deck = decks.get(id);
    if (deck && (deck.parentId ?? null) === parentId) {
      decks.set(id, { ...deck, sortIndex: i, updatedAt: now });
    }
  }
}

export function getMemoryDeck(id: string): Deck | undefined {
  return decks.get(id);
}

export function deleteMemoryDeck(id: string) {
  const toDelete: string[] = [];
  const walk = (rootId: string) => {
    toDelete.push(rootId);
    for (const d of decks.values()) {
      if (d.parentId === rootId) walk(d.id);
    }
  };
  walk(id);

  for (const deletedId of toDelete) {
    decks.delete(deletedId);
    for (const card of [...cards.values()]) {
      if (card.deckId !== deletedId) continue;
      cards.delete(card.id);
      for (const review of [...reviews.values()]) {
        if (review.cardId === card.id) reviews.delete(review.id);
      }
    }
  }
}

export function countMemoryDescendants(id: string): { folders: number; decks: number; cards: number } {
  let folders = 0;
  let deckCount = 0;
  const descendantIds: string[] = [];
  const walk = (rootId: string) => {
    for (const d of decks.values()) {
      if (d.parentId !== rootId) continue;
      if (d.kind === 'folder') folders += 1;
      else deckCount += 1;
      descendantIds.push(d.id);
      walk(d.id);
    }
  };
  walk(id);
  const cardCount = [...cards.values()].filter((c) => descendantIds.includes(c.deckId)).length;
  return { folders, decks: deckCount, cards: cardCount };
}

export function createMemoryCard(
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
): string {
  const targetDeck = decks.get(input.deckId);
  if (targetDeck && targetDeck.kind === 'folder') {
    throw new Error('Cannot add a card to a folder.');
  }
  const id = Crypto.randomUUID();
  const now = Date.now();
  cards.set(id, {
    id,
    deckId: input.deckId,
    type: input.type,
    front: input.front ?? null,
    back: input.back ?? null,
    clozeText: input.clozeText ?? null,
    clozeIndex: input.clozeIndex ?? null,
    clozeExtra: input.clozeExtra ?? null,
    stem: input.stem ?? null,
    options: input.options ?? null,
    correctIndex: input.correctIndex ?? null,
    hint: input.hint ?? null,
    explanation: input.explanation ?? null,
    markedForReview: input.markedForReview ?? false,
    topic: input.topic ?? null,
    tags: input.tags ?? null,
    source: input.source ?? null,
    ankiNoteId: input.ankiNoteId ?? null,
    due: now,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    learningSteps: 0,
    state: 0,
    lastReview: null,
    createdAt: now,
    updatedAt: now,
  });
  const deck = decks.get(input.deckId);
  if (deck) decks.set(input.deckId, { ...deck, updatedAt: now });
  return id;
}

export function listMemoryCardsInDeck(deckId: string): Card[] {
  return [...cards.values()]
    .filter((card) => card.deckId === deckId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function getMemoryCardsForDeck(deckId: string, limit = 200): Card[] {
  return listMemoryCardsInDeck(deckId).slice(0, limit);
}

export function getMemoryDueCardsForDeck(deckId: string, limit = 100): Card[] {
  const now = Date.now();
  return listMemoryCardsInDeck(deckId)
    .filter((card) => card.due <= now)
    .sort((a, b) => a.due - b.due)
    .slice(0, limit);
}

export function getAllMemoryDueCards(limit = 200): Card[] {
  const now = Date.now();
  return [...cards.values()]
    .filter((card) => card.due <= now)
    .sort((a, b) => a.due - b.due)
    .slice(0, limit);
}

export function updateMemoryCardSchedule(cardId: string, patch: Partial<Card>) {
  const current = cards.get(cardId);
  if (!current) return;
  cards.set(cardId, { ...current, ...patch, updatedAt: Date.now() });
}

export function appendMemoryReview(input: Omit<NewReview, 'id'>) {
  const id = Crypto.randomUUID();
  reviews.set(id, {
    id,
    cardId: input.cardId,
    rating: input.rating,
    reviewedAt: input.reviewedAt,
    duration: input.duration ?? null,
    timedSeconds: input.timedSeconds ?? null,
    selectedIndex: input.selectedIndex ?? null,
    wasMarked: input.wasMarked ?? false,
    missReason: input.missReason ?? null,
    spokenAnswer: input.spokenAnswer ?? null,
    matchScore: input.matchScore ?? null,
  });
}

export function getMemoryStuckCards(deckId: string, threshold = 3): Card[] {
  return listMemoryCardsInDeck(deckId)
    .filter((card) => card.lapses >= threshold)
    .sort((a, b) => b.lapses - a.lapses)
    .slice(0, 5);
}
