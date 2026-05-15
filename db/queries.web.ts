import type { Card, Deck, NewCard, NewDeck, NewReview } from './schema';
import {
  appendMemoryReview,
  createMemoryCard,
  createMemoryDeck,
  deleteMemoryDeck,
  getAllMemoryDueCards,
  getMemoryCardsForDeck,
  getMemoryDeck,
  getMemoryDueCardsForDeck,
  getMemoryStuckCards,
  listMemoryCardsInDeck,
  listMemoryDecks,
  reorderMemoryDecks,
  updateMemoryCardSchedule,
} from './memoryStore';

export async function listDecks(): Promise<(Deck & { dueCount: number; newCount: number; lastReviewedAt: number | null })[]> {
  return listMemoryDecks();
}

export async function createDeck(input: Omit<NewDeck, 'id' | 'createdAt' | 'updatedAt' | 'sortIndex'>): Promise<string> {
  return createMemoryDeck(input);
}

export async function reorderDecks(orderedDeckIds: string[]): Promise<void> {
  reorderMemoryDecks(orderedDeckIds);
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
