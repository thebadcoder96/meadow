import { seedSampleDeckIfNeeded } from '@/db/seedSampleDeck';
import {
  __resetMemoryForTests,
  createMemoryDeck,
  listMemoryDecks,
  listMemoryCardsInDeck,
  readMemorySetting,
  writeMemorySetting,
} from '@/db/memoryStore';

describe('seedSampleDeckIfNeeded', () => {
  beforeEach(() => {
    __resetMemoryForTests();
  });

  test('seeds a sample deck on a truly empty install', async () => {
    await seedSampleDeckIfNeeded();
    const allDecks = listMemoryDecks();
    expect(allDecks).toHaveLength(1);
    expect(allDecks[0]!.name).toBe('Sample: Meadow Basics');
    expect(allDecks[0]!.kind).toBe('deck');
    const cards = listMemoryCardsInDeck(allDecks[0]!.id);
    expect(cards.length).toBeGreaterThanOrEqual(3);
    expect(cards.length).toBeLessThanOrEqual(5);
    expect(readMemorySetting('initial_seed_done')).toBe('1');
  });

  test('does not seed if any deck already exists', async () => {
    createMemoryDeck({ name: 'Aleece personal deck', color: '#55785D', kind: 'deck' });
    await seedSampleDeckIfNeeded();
    const allDecks = listMemoryDecks();
    expect(allDecks).toHaveLength(1);
    expect(allDecks[0]!.name).toBe('Aleece personal deck');
  });

  test('does not seed if any folder already exists', async () => {
    createMemoryDeck({ name: 'School', color: '#A6B8AA', kind: 'folder' });
    await seedSampleDeckIfNeeded();
    const allDecks = listMemoryDecks();
    expect(allDecks).toHaveLength(1);
    expect(allDecks[0]!.name).toBe('School');
  });

  test('does not seed if initial_seed_done flag is set, even when empty', async () => {
    writeMemorySetting('initial_seed_done', '1');
    await seedSampleDeckIfNeeded();
    expect(listMemoryDecks()).toHaveLength(0);
  });

  test('is idempotent', async () => {
    await seedSampleDeckIfNeeded();
    await seedSampleDeckIfNeeded();
    expect(listMemoryDecks()).toHaveLength(1);
  });

  test('also marks the flag when an existing deck blocks seeding', async () => {
    createMemoryDeck({ name: 'Existing', color: '#55785D', kind: 'deck' });
    await seedSampleDeckIfNeeded();
    expect(readMemorySetting('initial_seed_done')).toBe('1');
  });
});
