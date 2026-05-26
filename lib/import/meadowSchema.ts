import { z } from 'zod';
import { DECK_COLORS, DECK_ICONS } from '@/lib/deckPresets';

const deckSchema = z.object({
  name: z.string().trim().min(1, 'Deck name is required'),
  description: z.string().trim().optional(),
  icon: z.enum(DECK_ICONS).optional(),
  emoji: z.enum(DECK_ICONS).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

const baseCardSchema = z.object({
  topic: z.string().trim().optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
  source: z.string().trim().optional(),
});

const basicCardSchema = baseCardSchema.extend({
  type: z.literal('basic'),
  front: z.string().trim().min(1, 'Basic cards need a front'),
  back: z.string().trim().min(1, 'Basic cards need a back'),
});

const clozeCardSchema = baseCardSchema.extend({
  type: z.literal('cloze'),
  clozeText: z.string().trim().min(1, 'Cloze cards need cloze text'),
  clozeIndex: z.number().int().positive().optional(),
  clozeExtra: z.string().trim().optional(),
}).refine((card) => /\{\{c\d+::/.test(card.clozeText), {
  message: 'Cloze text must include a {{c1::...}} marker',
  path: ['clozeText'],
});

const mcqCardSchema = baseCardSchema.extend({
  type: z.literal('mcq'),
  stem: z.string().trim().min(1, 'MCQ cards need a stem'),
  options: z.array(z.string().trim().min(1)).min(2, 'MCQ cards need at least two options'),
  correctIndex: z.number().int().nonnegative(),
  hint: z.string().trim().optional(),
  explanation: z.string().trim().optional(),
}).refine((card) => card.correctIndex < card.options.length, {
  message: 'correctIndex must point to an option',
  path: ['correctIndex'],
});

const cardSchema = z.discriminatedUnion('type', [basicCardSchema, clozeCardSchema, mcqCardSchema]);

export const meadowDeckSchema = z.object({
  version: z.literal(1),
  deck: deckSchema,
  cards: z.array(cardSchema).min(1, 'A Meadow file needs at least one card'),
});

export type MeadowDeck = z.infer<typeof meadowDeckSchema>;
export type MeadowCard = MeadowDeck['cards'][number];

export interface MeadowPreview {
  deckName: string;
  deckIcon: string;
  deckColor: string;
  cardCount: number;
  byType: Record<'basic' | 'cloze' | 'mcq', number>;
  cards: MeadowCard[];
  parsed: MeadowDeck;
}

export function parseMeadowJson(input: string): MeadowPreview {
  let raw: unknown;
  try {
    raw = JSON.parse(input);
  } catch {
    throw new Error('This is not valid JSON.');
  }

  const parsed = meadowDeckSchema.parse(raw);
  const byType = parsed.cards.reduce(
    (counts, card) => {
      counts[card.type] += 1;
      return counts;
    },
    { basic: 0, cloze: 0, mcq: 0 },
  );

  return {
    deckName: parsed.deck.name,
    deckIcon: parsed.deck.icon ?? parsed.deck.emoji ?? DECK_ICONS[0]!,
    deckColor: parsed.deck.color ?? DECK_COLORS[0]!,
    cardCount: parsed.cards.length,
    byType,
    cards: parsed.cards,
    parsed,
  };
}

export function formatZodError(error: unknown): string {
  if (error instanceof z.ZodError) {
    return error.issues.map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`).join('\n');
  }
  if (error instanceof Error) return error.message;
  return 'Could not read this Meadow file.';
}
