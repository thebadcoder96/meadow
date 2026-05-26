import { DECK_COLORS, DECK_ICONS } from '@/lib/deckPresets';
import type { MeadowCard } from './meadowSchema';

export interface AnkiFieldDef {
  name: string;
  ord?: number;
}

export interface AnkiTemplateDef {
  name?: string;
  qfmt?: string;
  afmt?: string;
}

export interface AnkiModelDef {
  name?: string;
  type?: number;
  flds?: AnkiFieldDef[];
  tmpls?: AnkiTemplateDef[];
}

export interface AnkiDeckDef {
  name?: string;
}

export interface AnkiNoteRow {
  id: number;
  mid: number;
  flds: string;
  tags?: string | null;
}

export interface AnkiCardRow {
  id: number;
  nid: number;
  did: number;
  ord: number;
}

export interface AnkiCollectionData {
  models: Record<string, AnkiModelDef>;
  decks: Record<string, AnkiDeckDef>;
  notes: AnkiNoteRow[];
  cards: AnkiCardRow[];
}

export type AnkiImportedCard = MeadowCard & {
  ankiNoteId: number;
  tags?: string[];
};

export interface AnkiImportGroup {
  deckName: string;
  deckIcon: string;
  deckColor: string;
  cards: AnkiImportedCard[];
}

export interface AnkiPreview {
  deckName: string;
  deckIcon: string;
  deckColor: string;
  cardCount: number;
  byType: Record<'basic' | 'cloze' | 'mcq', number>;
  cards: AnkiImportedCard[];
  groups: AnkiImportGroup[];
}

const FIELD_SEPARATOR = '\x1f';

const ENTITY_MAP: Record<string, string> = {
  amp: '&',
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
  apos: "'",
};

export function splitAnkiFields(flds: string): string[] {
  return flds.split(FIELD_SEPARATOR);
}

export function stripAnkiHtml(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|li|tr|h[1-6])>/gi, '\n')
    .replace(/<hr[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITY_MAP[name.toLowerCase()] ?? match)
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function getFieldMap(model: AnkiModelDef, flds: string): Record<string, string> {
  const values = splitAnkiFields(flds);
  const out: Record<string, string> = {};
  for (const field of model.flds ?? []) {
    const index = field.ord ?? Object.keys(out).length;
    out[field.name] = stripAnkiHtml(values[index] ?? '');
  }
  return out;
}

function findField(fieldMap: Record<string, string>, names: string[]): string {
  for (const name of names) {
    const value = fieldMap[name];
    if (value) return value;
  }
  return '';
}

function renderTemplate(source: string | undefined, fieldMap: Record<string, string>): string {
  if (!source) return '';
  let rendered = source
    .replace(/\{\{FrontSide\}\}/g, '')
    .replace(/\{\{type:([^}]+)\}\}/g, (_, name: string) => fieldMap[name.trim()] ?? '')
    .replace(/\{\{hint:([^}]+)\}\}/g, (_, name: string) => fieldMap[name.trim()] ?? '')
    .replace(/\{\{#([^}]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, name: string, body: string) =>
      fieldMap[name.trim()] ? body : '',
    )
    .replace(/\{\{\^([^}]+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (_, name: string, body: string) =>
      fieldMap[name.trim()] ? '' : body,
    )
    .replace(/\{\{[^}:]+:([^}]+)\}\}/g, (_, name: string) => fieldMap[name.trim()] ?? '')
    .replace(/\{\{([^}]+)\}\}/g, (_, name: string) => fieldMap[name.trim()] ?? '');

  rendered = rendered.replace(/\s*<hr[^>]*>\s*/gi, '\n');
  return stripAnkiHtml(rendered);
}

function parseTags(tags: string | null | undefined): string[] {
  return (tags ?? '')
    .trim()
    .split(/\s+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function convertCard(note: AnkiNoteRow, card: AnkiCardRow, model: AnkiModelDef): AnkiImportedCard | null {
  const fieldMap = getFieldMap(model, note.flds);
  const tags = parseTags(note.tags);

  if (model.type === 1) {
    const clozeText = findField(fieldMap, ['Text', 'Cloze', 'Question']) || Object.values(fieldMap)[0] || '';
    if (!/\{\{c\d+::/.test(clozeText)) return null;
    const clozeExtra = findField(fieldMap, ['Extra', 'Back', 'Explanation']);
    return {
      type: 'cloze',
      clozeText,
      clozeIndex: card.ord + 1,
      clozeExtra: clozeExtra || undefined,
      tags: tags.length > 0 ? tags : undefined,
      source: 'Anki import',
      ankiNoteId: note.id,
    };
  }

  const template = model.tmpls?.[card.ord];
  const fallbackFront = findField(fieldMap, ['Front', 'Question', 'Prompt', 'Text', 'Term']) || Object.values(fieldMap)[0] || '';
  const fallbackBack = findField(fieldMap, ['Back', 'Answer', 'Extra', 'Definition']) || Object.values(fieldMap)[1] || '';
  const front = renderTemplate(template?.qfmt, fieldMap) || fallbackFront;
  const back = renderTemplate(template?.afmt, fieldMap) || fallbackBack;

  if (!front || !back) return null;
  return {
    type: 'basic',
    front,
    back,
    tags: tags.length > 0 ? tags : undefined,
    source: 'Anki import',
    ankiNoteId: note.id,
  };
}

export function buildAnkiPreview(data: AnkiCollectionData): AnkiPreview {
  const notes = new Map(data.notes.map((note) => [note.id, note]));
  const groups = new Map<string, AnkiImportGroup>();

  for (const cardRow of data.cards) {
    const note = notes.get(cardRow.nid);
    if (!note) continue;
    const model = data.models[String(note.mid)];
    if (!model) continue;
    const card = convertCard(note, cardRow, model);
    if (!card) continue;

    const deckDef = data.decks[String(cardRow.did)];
    const deckName = deckDef?.name?.trim() || 'Anki import';
    const existing = groups.get(deckName);
    if (existing) {
      existing.cards.push(card);
    } else {
      const index = groups.size;
      groups.set(deckName, {
        deckName,
        deckIcon: DECK_ICONS[index % DECK_ICONS.length] ?? DECK_ICONS[0]!,
        deckColor: DECK_COLORS[index % DECK_COLORS.length] ?? DECK_COLORS[0]!,
        cards: [card],
      });
    }
  }

  const grouped = Array.from(groups.values()).filter((group) => group.cards.length > 0);
  const allCards = grouped.flatMap((group) => group.cards);
  if (allCards.length === 0) {
    throw new Error('No importable basic or cloze cards were found in this Anki deck.');
  }

  const byType = allCards.reduce(
    (counts, card) => {
      counts[card.type] += 1;
      return counts;
    },
    { basic: 0, cloze: 0, mcq: 0 },
  );

  const first = grouped[0]!;
  return {
    deckName: grouped.length === 1 ? first.deckName : `${grouped.length} Anki decks`,
    deckIcon: first.deckIcon,
    deckColor: first.deckColor,
    cardCount: allCards.length,
    byType,
    cards: allCards,
    groups: grouped,
  };
}
