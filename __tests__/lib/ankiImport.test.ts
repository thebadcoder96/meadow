import { buildAnkiPreview, stripAnkiHtml, type AnkiCollectionData } from '@/lib/import/ankiConvert';
import { relaxWalHeader, selectCollectionBytes } from '@/lib/import/ankiBinary';

const SQLITE_MAGIC = 'SQLite format 3\x00';

function sqliteFixture(payload = ''): Uint8Array {
  const bytes = new Uint8Array(SQLITE_MAGIC.length + payload.length);
  for (let i = 0; i < SQLITE_MAGIC.length; i += 1) bytes[i] = SQLITE_MAGIC.charCodeAt(i);
  for (let i = 0; i < payload.length; i += 1) bytes[SQLITE_MAGIC.length + i] = payload.charCodeAt(i);
  return bytes;
}

// Real Zstd-compressed SQLite database with the modern Anki schema
// (notetypes/fields/templates/decks/notes/cards). Decompresses to a 32KB valid SQLite file.
// Generated once via Python zstandard. Inline so the test is self-contained.
const MODERN_ANKI21B_BASE64 =
  'KLUv/WAAf+UQAOaYWj9QadMcQBi16aKdmY6oqhqoLMe6z+dg0ol2N8qO2u5282dPOyxwwrRELWgGgAXxjhNIB7M2cKjkEaObrLXfZApIAEwASAB3RoujyVzRujJWJ2Kyd9o7q4UgcwOoHRygcwyeUWGoNpMKkwwTimfhPaNy/ysKBYhP70v/3fQ/xgPvfoAXiFlm2/3EmjHOgoo1k1oEoyGEEolziSAztZ9Mgmu+WkPEc9ku1SIG0006TDdZATWE0EkeXCxmpRFzNbCuiG2lN4sYj5UgejqZiU2HInYsCetSsIkUe4g2GwI4UVJTFlNqBFCUFE0bL/S+8aL/1cSw1MBDevJ493j9v4ouMHLNV2sPBFNbsU+DulKBLqrI2kOUcM3SXmQ1O1BbLNBBHFwC/6WWPt4/IsqFT91RpKnQewiiUmyTEuaU+Go3ixlLxXdOsBKUygDVkbZovGtoW6V3YsAh0YTjneM1gUg3GVGZKKkBdLx3ZO0GQ6hxJVKQkAREU06KWQOgAikKbkvSBhJg0MmGAhkGR53wO2LHBBPPTDDBBwLp424AHCfH705O0scbABvWJkhE4xcAuAd2fnQ8ANYlc591YvVq0jCIopHv8BFWqhOPySUYczxnwwbTP40bx2zJhlz4R5XBEnWqMSQ3JIUvns0YXE1RR8R2FUMeXC83H3Y/zoyJ1MOwvYhzAO4BJbiSR469mi5Bj5WKTpNSjQVhY8H7Aw==';

function base64ToBytes(b64: string): Uint8Array {
  const buf = Buffer.from(b64, 'base64');
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

function bytesStartWithSqliteMagic(bytes: Uint8Array): boolean {
  for (let i = 0; i < SQLITE_MAGIC.length; i += 1) {
    if (bytes[i] !== SQLITE_MAGIC.charCodeAt(i)) return false;
  }
  return true;
}

describe('selectCollectionBytes (Anki .apkg format dispatch)', () => {
  it('decompresses collection.anki21b when present (modern Zstd format)', () => {
    const result = selectCollectionBytes({
      'collection.anki21b': base64ToBytes(MODERN_ANKI21B_BASE64),
    });
    expect(bytesStartWithSqliteMagic(result)).toBe(true);
    expect(result.length).toBeGreaterThan(1000);
  });

  it('prefers Zstd .anki21b over the .anki2 downgrade stub from modern Anki', () => {
    const stubBytes = sqliteFixture('STUB CONTENT');
    const result = selectCollectionBytes({
      'collection.anki21b': base64ToBytes(MODERN_ANKI21B_BASE64),
      'collection.anki2': stubBytes,
    });
    expect(bytesStartWithSqliteMagic(result)).toBe(true);
    expect(result.length).toBeGreaterThan(stubBytes.length);
  });

  // Legacy-path checks use content equality (toEqual) rather than identity (toBe), because the
  // selector defensively copies legacy bytes so it can flip the WAL header without mutating the
  // caller's input dict.

  it('falls back to raw collection.anki21 when .anki21b is absent', () => {
    const anki21Bytes = sqliteFixture('LEGACY_V2');
    const result = selectCollectionBytes({ 'collection.anki21': anki21Bytes });
    expect(Array.from(result)).toEqual(Array.from(anki21Bytes));
  });

  it('falls back to raw collection.anki2 when no modern file exists', () => {
    const anki2Bytes = sqliteFixture('LEGACY_V1');
    const result = selectCollectionBytes({ 'collection.anki2': anki2Bytes });
    expect(Array.from(result)).toEqual(Array.from(anki2Bytes));
  });

  it('prefers .anki21 over .anki2 when both are raw legacy files', () => {
    const anki2Bytes = sqliteFixture('LEGACY_V1');
    const anki21Bytes = sqliteFixture('LEGACY_V2');
    const result = selectCollectionBytes({
      'collection.anki2': anki2Bytes,
      'collection.anki21': anki21Bytes,
    });
    expect(Array.from(result)).toEqual(Array.from(anki21Bytes));
  });

  it('ignores .anki21b without Zstd magic and falls back to raw legacy file', () => {
    const notReallyZstd = sqliteFixture('NOT ZSTD');
    const anki2Bytes = sqliteFixture('LEGACY');
    const result = selectCollectionBytes({
      'collection.anki21b': notReallyZstd,
      'collection.anki2': anki2Bytes,
    });
    expect(Array.from(result)).toEqual(Array.from(anki2Bytes));
  });

  it('throws a clear error when no readable collection is present', () => {
    expect(() => selectCollectionBytes({})).toThrow(/does not include a readable collection database/);
    expect(() => selectCollectionBytes({ media: new Uint8Array([1, 2, 3]) })).toThrow(
      /does not include a readable collection database/,
    );
  });

  it('finds an unconventionally named collection.* file as a last resort', () => {
    const odd = sqliteFixture('ODDLY_NAMED');
    // legacy path now defensively copies + flips WAL header, so identity check is on bytes value
    const result = selectCollectionBytes({ 'collection.something': odd });
    expect(bytesStartWithSqliteMagic(result)).toBe(true);
    expect(result.length).toBe(odd.length);
  });

  it('flips WAL-mode SQLite header (bytes 18/19) to rollback-journal so deserializeDatabaseAsync works', () => {
    // Simulate a decompressed SQLite file whose header declares WAL mode (the modern Anki case).
    // SQLite in-memory deserialize cannot open WAL companion files, so the header must be relaxed.
    const wal = sqliteFixture('WAL_DB');
    wal[18] = 2;
    wal[19] = 2;
    const patched = relaxWalHeader(wal);
    expect(patched[18]).toBe(1);
    expect(patched[19]).toBe(1);
  });

  it('leaves non-WAL SQLite headers untouched', () => {
    const journal = sqliteFixture('ROLLBACK');
    journal[18] = 1;
    journal[19] = 1;
    const result = relaxWalHeader(journal);
    expect(result[18]).toBe(1);
    expect(result[19]).toBe(1);
  });
});

describe('Anki import conversion', () => {
  it('strips common Anki HTML into readable text', () => {
    expect(stripAnkiHtml('<div>Alanine&nbsp;&amp;&nbsp;glycine</div><br><b>small</b>')).toBe('Alanine & glycine\n\nsmall');
  });

  it('converts a basic card using model templates', () => {
    const data: AnkiCollectionData = {
      decks: { '1': { name: 'Amino acids' } },
      models: {
        '10': {
          name: 'Basic',
          type: 0,
          flds: [{ name: 'Front', ord: 0 }, { name: 'Back', ord: 1 }],
          tmpls: [{ name: 'Card 1', qfmt: '{{Front}}', afmt: '{{FrontSide}}<hr id=answer>{{Back}}' }],
        },
      },
      notes: [{ id: 100, mid: 10, flds: 'Alanine\x1fAla / A', tags: ' amino-acids biochem ' }],
      cards: [{ id: 200, nid: 100, did: 1, ord: 0 }],
    };

    const preview = buildAnkiPreview(data);

    expect(preview.deckName).toBe('Amino acids');
    expect(preview.cardCount).toBe(1);
    expect(preview.byType.basic).toBe(1);
    expect(preview.cards[0]).toMatchObject({
      type: 'basic',
      front: 'Alanine',
      back: 'Ala / A',
      tags: ['amino-acids', 'biochem'],
      ankiNoteId: 100,
    });
  });

  it('converts a basic card when only field definitions are available', () => {
    const data: AnkiCollectionData = {
      decks: { '1': { name: 'Amino acids' } },
      models: {
        '10': {
          name: 'Basic',
          type: 0,
          flds: [{ name: 'Front', ord: 0 }, { name: 'Back', ord: 1 }],
          tmpls: [],
        },
      },
      notes: [{ id: 103, mid: 10, flds: 'Lysine\x1fLys / K', tags: '' }],
      cards: [{ id: 204, nid: 103, did: 1, ord: 0 }],
    };

    const preview = buildAnkiPreview(data);

    expect(preview.cardCount).toBe(1);
    expect(preview.cards[0]).toMatchObject({
      type: 'basic',
      front: 'Lysine',
      back: 'Lys / K',
    });
  });

  it('converts reverse templates as separate basic cards', () => {
    const data: AnkiCollectionData = {
      decks: { '1': { name: 'Definitions' } },
      models: {
        '10': {
          name: 'Basic and reversed',
          type: 0,
          flds: [{ name: 'Front', ord: 0 }, { name: 'Back', ord: 1 }],
          tmpls: [
            { name: 'Forward', qfmt: '{{Front}}', afmt: '{{FrontSide}}<hr>{{Back}}' },
            { name: 'Reverse', qfmt: '{{Back}}', afmt: '{{FrontSide}}<hr>{{Front}}' },
          ],
        },
      },
      notes: [{ id: 101, mid: 10, flds: 'Glycine\x1fGly / G', tags: '' }],
      cards: [
        { id: 201, nid: 101, did: 1, ord: 0 },
        { id: 202, nid: 101, did: 1, ord: 1 },
      ],
    };

    const preview = buildAnkiPreview(data);

    expect(preview.cardCount).toBe(2);
    expect(preview.cards[1]).toMatchObject({
      type: 'basic',
      front: 'Gly / G',
      back: 'Glycine',
    });
  });

  it('converts cloze notes with the matching cloze index', () => {
    const data: AnkiCollectionData = {
      decks: { '1': { name: 'Pathoma' } },
      models: {
        '20': {
          name: 'Cloze',
          type: 1,
          flds: [{ name: 'Text', ord: 0 }, { name: 'Extra', ord: 1 }],
          tmpls: [{ name: 'Cloze', qfmt: '{{cloze:Text}}', afmt: '{{cloze:Text}}<br>{{Extra}}' }],
        },
      },
      notes: [{ id: 102, mid: 20, flds: 'The {{c2::rate-limiting}} enzyme is key.\x1fThink pathway control.', tags: '' }],
      cards: [{ id: 203, nid: 102, did: 1, ord: 1 }],
    };

    const preview = buildAnkiPreview(data);

    expect(preview.byType.cloze).toBe(1);
    expect(preview.cards[0]).toMatchObject({
      type: 'cloze',
      clozeIndex: 2,
      clozeText: 'The {{c2::rate-limiting}} enzyme is key.',
      clozeExtra: 'Think pathway control.',
    });
  });
});
