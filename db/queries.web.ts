import type { Card, Deck, NewCard, NewDeck, NewReview } from './schema';
import {
  appendMemoryReview,
  countMemoryDescendants,
  createMemoryCard,
  createMemoryDeck,
  deleteMemoryDeck,
  getAllMemoryDueCards,
  getMemoryCardsForDeck,
  getMemoryDeck,
  getMemoryDeckPath,
  getMemoryDueCardsForDeck,
  getMemoryStuckCards,
  listMemoryCardsInDeck,
  listMemoryChildren,
  listMemoryDecks,
  listMemoryDueDecks,
  moveMemoryDeck,
  rescueMemoryOrphans,
  reorderMemoryDecks,
  updateMemoryCardSchedule,
  updateMemoryDeck,
} from './memoryStore';

export async function listDecks(): Promise<(Deck & { dueCount: number; newCount: number; lastReviewedAt: number | null })[]> {
  return listMemoryDecks();
}

export async function createDeck(input: Omit<NewDeck, 'id' | 'createdAt' | 'updatedAt' | 'sortIndex'> & { kind?: 'deck' | 'folder' }): Promise<string> {
  return createMemoryDeck(input);
}

export async function reorderDecks(orderedDeckIds: string[], parentId: string | null = null): Promise<void> {
  reorderMemoryDecks(orderedDeckIds, parentId);
}

export async function listChildren(parentId: string | null) {
  return listMemoryChildren(parentId);
}

export async function listDueDecks() {
  return listMemoryDueDecks();
}

export async function getDeckPath(id: string) {
  return getMemoryDeckPath(id);
}

export async function moveDeck(id: string, newParentId: string | null) {
  moveMemoryDeck(id, newParentId);
}

export async function updateDeck(
  id: string,
  patch: { name?: string; color?: string; emoji?: string | null },
) {
  updateMemoryDeck(id, patch);
}

export async function rescueOrphans() {
  rescueMemoryOrphans();
}

export async function countDescendants(id: string) {
  return countMemoryDescendants(id);
}

export async function getDeck(id: string): Promise<Deck | undefined> {
  return getMemoryDeck(id);
}

export async function deleteDeck(id: string): Promise<void> {
  deleteMemoryDeck(id);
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
  return createMemoryCard(input);
}

export async function listCardsInDeck(deckId: string): Promise<Card[]> {
  return listMemoryCardsInDeck(deckId);
}

export async function getCardsForDeck(deckId: string, limit = 200): Promise<Card[]> {
  return getMemoryCardsForDeck(deckId, limit);
}

export async function getDueCardsForDeck(deckId: string, limit = 100): Promise<Card[]> {
  return getMemoryDueCardsForDeck(deckId, limit);
}

export async function getAllDueCards(limit = 200): Promise<Card[]> {
  return getAllMemoryDueCards(limit);
}

export async function updateCardSchedule(cardId: string, patch: Partial<Card>): Promise<void> {
  updateMemoryCardSchedule(cardId, patch);
}

export async function appendReview(input: Omit<NewReview, 'id'>): Promise<void> {
  appendMemoryReview(input);
}

export async function getStuckCards(deckId: string, threshold = 3): Promise<Card[]> {
  return getMemoryStuckCards(deckId, threshold);
}
