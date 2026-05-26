import { createMemoryCard, createMemoryDeck, listMemoryDecks, readMemorySetting, writeMemorySetting } from './memoryStore';
import {
  SAMPLE_CARDS,
  SAMPLE_DECK_COLOR,
  SAMPLE_DECK_EMOJI,
  SAMPLE_DECK_NAME,
  SEED_FLAG_KEY,
} from './sampleDeckContent';

export async function seedSampleDeckIfNeeded(): Promise<void> {
  if (readMemorySetting(SEED_FLAG_KEY) === '1') return;

  const existing = listMemoryDecks();
  if (existing.length > 0) {
    writeMemorySetting(SEED_FLAG_KEY, '1');
    return;
  }

  const deckId = createMemoryDeck({
    name: SAMPLE_DECK_NAME,
    color: SAMPLE_DECK_COLOR,
    emoji: SAMPLE_DECK_EMOJI,
    kind: 'deck',
  });

  for (const sample of SAMPLE_CARDS) {
    createMemoryCard({
      deckId,
      type: sample.type,
      front: sample.front,
      back: sample.back,
      clozeText: sample.clozeText,
      clozeIndex: sample.clozeIndex,
      stem: sample.stem,
      options: sample.options,
      correctIndex: sample.correctIndex,
      explanation: sample.explanation,
    });
  }

  writeMemorySetting(SEED_FLAG_KEY, '1');
}
