import * as Crypto from 'expo-crypto';
import { db } from './client';
import { decks, cards } from './schema';
import { readSetting, writeSetting } from './settingsStore';
import {
  SAMPLE_CARDS,
  SAMPLE_DECK_COLOR,
  SAMPLE_DECK_EMOJI,
  SAMPLE_DECK_NAME,
  SEED_FLAG_KEY,
} from './sampleDeckContent';

export async function seedSampleDeckIfNeeded(): Promise<void> {
  const flag = await readSetting(SEED_FLAG_KEY);
  if (flag === '1') return;

  const existing = await db.select({ id: decks.id }).from(decks).limit(1);
  if (existing.length > 0) {
    await writeSetting(SEED_FLAG_KEY, '1');
    return;
  }

  const now = Date.now();
  const deckId = Crypto.randomUUID();

  await db.insert(decks).values({
    id: deckId,
    name: SAMPLE_DECK_NAME,
    color: SAMPLE_DECK_COLOR,
    emoji: SAMPLE_DECK_EMOJI,
    kind: 'deck',
    sortIndex: 0,
    createdAt: now,
    updatedAt: now,
  });

  for (const sample of SAMPLE_CARDS) {
    await db.insert(cards).values({
      id: Crypto.randomUUID(),
      deckId,
      type: sample.type,
      front: sample.front ?? null,
      back: sample.back ?? null,
      clozeText: sample.clozeText ?? null,
      clozeIndex: sample.clozeIndex ?? null,
      stem: sample.stem ?? null,
      options: sample.options ?? null,
      correctIndex: sample.correctIndex ?? null,
      explanation: sample.explanation ?? null,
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
  }

  await writeSetting(SEED_FLAG_KEY, '1');
}
