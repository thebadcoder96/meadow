import { DECK_COLORS, DECK_ICONS } from '@/lib/deckPresets';
import { createCard, createDeck } from '@/db/queries';
import {
  formatZodError,
  meadowDeckSchema,
  parseMeadowJson,
  type MeadowCard,
  type MeadowDeck,
  type MeadowPreview,
} from './meadowSchema';

function optional(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

export interface ImportDeckOverrides {
  name?: string;
  icon?: string;
  color?: string;
  parentId?: string | null;
}

export async function importMeadowDeck(
  parsed: MeadowDeck,
  overrides: ImportDeckOverrides = {},
): Promise<{ deckId: string; cardCount: number }> {
  const deckId = await createDeck({
    name: overrides.name ?? parsed.deck.name,
    description: optional(parsed.deck.description),
    emoji: overrides.icon ?? parsed.deck.icon ?? parsed.deck.emoji ?? DECK_ICONS[0]!,
    color: overrides.color ?? parsed.deck.color ?? DECK_COLORS[0]!,
    parentId: overrides.parentId ?? null,
  });

  for (const card of parsed.cards) {
    const shared = {
      deckId,
      topic: optional(card.topic),
      tags: card.tags ?? null,
      source: optional(card.source) ?? 'Meadow import',
    };

    if (card.type === 'basic') {
      await createCard({ ...shared, type: 'basic', front: card.front, back: card.back });
    } else if (card.type === 'cloze') {
      await createCard({
        ...shared,
        type: 'cloze',
        clozeText: card.clozeText,
        clozeIndex: card.clozeIndex ?? 1,
        clozeExtra: optional(card.clozeExtra),
      });
    } else {
      await createCard({
        ...shared,
        type: 'mcq',
        stem: card.stem,
        options: card.options,
        correctIndex: card.correctIndex,
        hint: optional(card.hint),
        explanation: optional(card.explanation),
      });
    }
  }

  return { deckId, cardCount: parsed.cards.length };
}

export { formatZodError, meadowDeckSchema, parseMeadowJson };
export type { MeadowCard, MeadowDeck, MeadowPreview };
