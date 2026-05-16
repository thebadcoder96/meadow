import { unzipSync } from 'fflate';
import { deserializeDatabaseAsync } from 'expo-sqlite';
import { createCard, createDeck } from '@/db/queries';
import {
  buildAnkiPreview,
  type AnkiCardRow,
  type AnkiCollectionData,
  type AnkiDeckDef,
  type AnkiModelDef,
  type AnkiNoteRow,
  type AnkiPreview,
  type AnkiTemplateDef,
} from './ankiConvert';
import { selectCollectionBytes } from './ankiBinary';

export { selectCollectionBytes } from './ankiBinary';

interface ColRow {
  models: string | null;
  decks: string | null;
}

interface NormalizedNotetypeRow {
  id: number;
  name: string;
}

interface NormalizedFieldRow {
  ntid: number;
  ord: number;
  name: string;
}

interface NormalizedTemplateRow {
  ntid: number;
  ord: number;
  name: string;
}

interface NormalizedDeckRow {
  id: number;
  name: string;
}

export async function parseAnkiPackage(bytes: Uint8Array): Promise<AnkiPreview> {
  const entries = unzipSync(bytes);
  const collectionBytes = selectCollectionBytes(entries);
  const database = await deserializeDatabaseAsync(collectionBytes, { useNewConnection: true });

  try {
    const notes = await database.getAllAsync<AnkiNoteRow>('SELECT id, mid, flds, tags FROM notes ORDER BY id');
    const cards = await database.getAllAsync<AnkiCardRow>('SELECT id, nid, did, ord FROM cards ORDER BY id');

    const data = await loadCollectionMetadata(database, notes, cards);
    return buildAnkiPreview(data);
  } finally {
    await database.closeAsync();
  }
}

async function loadCollectionMetadata(
  database: Awaited<ReturnType<typeof deserializeDatabaseAsync>>,
  notes: AnkiNoteRow[],
  cards: AnkiCardRow[],
): Promise<AnkiCollectionData> {
  // Modern (anki21b) databases use dedicated tables. Legacy (anki2/anki21) puts everything
  // in col.models / col.decks JSON. Try the modern path first — if notetypes is missing,
  // fall back to the legacy JSON.
  const hasNotetypes = await tableExists(database, 'notetypes');
  if (hasNotetypes) {
    return readNormalizedCollection(database, notes, cards);
  }

  const col = await database.getFirstAsync<ColRow>('SELECT models, decks FROM col LIMIT 1');
  if (!col || !col.models || !col.decks) {
    throw new Error('This Anki collection has no notetype metadata we can read.');
  }
  return {
    models: JSON.parse(col.models) as Record<string, AnkiModelDef>,
    decks: JSON.parse(col.decks) as Record<string, AnkiDeckDef>,
    notes,
    cards,
  };
}

async function tableExists(
  database: Awaited<ReturnType<typeof deserializeDatabaseAsync>>,
  name: string,
): Promise<boolean> {
  const row = await database.getFirstAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name=? LIMIT 1",
    [name],
  );
  return row != null;
}

async function readNormalizedCollection(
  database: Awaited<ReturnType<typeof deserializeDatabaseAsync>>,
  notes: AnkiNoteRow[],
  cards: AnkiCardRow[],
): Promise<AnkiCollectionData> {
  const notetypes = await database.getAllAsync<NormalizedNotetypeRow>('SELECT id, name FROM notetypes');
  const fields = await database.getAllAsync<NormalizedFieldRow>('SELECT ntid, ord, name FROM fields');
  const templates = await database.getAllAsync<NormalizedTemplateRow>('SELECT ntid, ord, name FROM templates');
  const deckRows = await database.getAllAsync<NormalizedDeckRow>('SELECT id, name FROM decks');

  const models: Record<string, AnkiModelDef> = {};
  for (const notetype of notetypes) {
    const tmpls: AnkiTemplateDef[] = templates
      .filter((tmpl) => tmpl.ntid === notetype.id)
      .sort((a, b) => a.ord - b.ord)
      .map((tmpl) => ({ name: tmpl.name }));
    models[String(notetype.id)] = {
      name: notetype.name,
      type: /cloze/i.test(notetype.name) ? 1 : 0,
      flds: fields
        .filter((field) => field.ntid === notetype.id)
        .sort((a, b) => a.ord - b.ord)
        .map((field) => ({ name: field.name, ord: field.ord })),
      tmpls,
    };
  }

  const decks: Record<string, AnkiDeckDef> = {};
  for (const deck of deckRows) decks[String(deck.id)] = { name: deck.name };

  return { models, decks, notes, cards };
}

function optional(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

export interface ImportAnkiOverrides {
  name?: string;
  icon?: string;
  color?: string;
  parentId?: string | null;
}

export async function importAnkiPreview(
  preview: AnkiPreview,
  overrides: ImportAnkiOverrides = {},
): Promise<{ deckId: string; cardCount: number }> {
  let firstDeckId = '';
  let cardCount = 0;

  for (const [index, group] of preview.groups.entries()) {
    const canOverrideGroup = preview.groups.length === 1 || index === 0;
    const deckId = await createDeck({
      name: canOverrideGroup ? overrides.name ?? group.deckName : group.deckName,
      description: 'Imported from Anki.',
      emoji: canOverrideGroup ? overrides.icon ?? group.deckIcon : group.deckIcon,
      color: canOverrideGroup ? overrides.color ?? group.deckColor : group.deckColor,
      parentId: overrides.parentId ?? null,
    });
    if (!firstDeckId) firstDeckId = deckId;

    for (const card of group.cards) {
      const shared = {
        deckId,
        topic: null,
        tags: card.tags && card.tags.length > 0 ? card.tags : null,
        source: 'Anki import',
        ankiNoteId: card.ankiNoteId,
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
      cardCount += 1;
    }
  }

  return { deckId: firstDeckId, cardCount };
}

export type { AnkiPreview };
