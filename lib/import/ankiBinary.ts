/**
 * Pure binary helpers for Anki .apkg parsing. No DB or native dependencies.
 *
 * Modern Anki (post-2023) ships:
 *   - collection.anki21b — Zstd-compressed SQLite with the real data
 *   - collection.anki2   — a 1-row "please upgrade Anki" stub for backward compat
 *
 * Older Anki ships:
 *   - collection.anki21  — raw SQLite, v2-scheduler era
 *   - collection.anki2   — raw SQLite, legacy era
 *
 * We prefer the newest format that's actually present and readable.
 */

import { decompress as zstdDecompress } from 'fzstd';

const SQLITE_HEADER = 'SQLite format 3\x00';
const ZSTD_MAGIC = [0x28, 0xb5, 0x2f, 0xfd];

function hasMagic(bytes: Uint8Array, magic: number[]): boolean {
  if (bytes.length < magic.length) return false;
  for (let i = 0; i < magic.length; i += 1) {
    if (bytes[i] !== magic[i]) return false;
  }
  return true;
}

export function isSqliteDatabase(bytes: Uint8Array): boolean {
  const header = Array.from(bytes.slice(0, SQLITE_HEADER.length))
    .map((value) => String.fromCharCode(value))
    .join('');
  return header === SQLITE_HEADER;
}

export function isZstdCompressed(bytes: Uint8Array): boolean {
  return hasMagic(bytes, ZSTD_MAGIC);
}

/**
 * SQLite header bytes 18 (write version) and 19 (read version):
 *   1 = legacy rollback journal
 *   2 = WAL mode
 *
 * `expo-sqlite`'s `deserializeDatabaseAsync` creates an in-memory database with no
 * filesystem. If the source DB was last written in WAL mode, SQLite will try to open
 * the companion `-wal` and `-shm` files at first `prepareAsync` and fail with
 * SQLITE_CANTOPEN (error 14, "unable to open database file").
 *
 * Modern Anki always checkpoints WAL fully before exporting an .apkg, so all data
 * lives in the main pages. Flipping these bytes to 1 tells SQLite "treat this as
 * rollback journal" — no data loss, just disables WAL access on this read-only copy.
 *
 * Mutates `bytes` in place. Returns `bytes` for convenience.
 */
export function relaxWalHeader(bytes: Uint8Array): Uint8Array {
  if (bytes.length > 19 && bytes[18] === 2 && bytes[19] === 2) {
    bytes[18] = 1;
    bytes[19] = 1;
  }
  return bytes;
}

export function selectCollectionBytes(entries: Record<string, Uint8Array>): Uint8Array {
  const anki21b = entries['collection.anki21b'];
  if (anki21b && isZstdCompressed(anki21b)) {
    const decompressed = zstdDecompress(anki21b);
    if (!isSqliteDatabase(decompressed)) {
      throw new Error('Decompressed collection.anki21b is not a valid SQLite database.');
    }
    return relaxWalHeader(decompressed);
  }

  for (const name of ['collection.anki21', 'collection.anki2']) {
    const bytes = entries[name];
    if (bytes && isSqliteDatabase(bytes)) return relaxWalHeader(new Uint8Array(bytes));
  }

  const fallback = Object.entries(entries).find(
    ([name, bytes]) => name.startsWith('collection.') && isSqliteDatabase(bytes),
  );
  if (fallback) return relaxWalHeader(new Uint8Array(fallback[1]));

  throw new Error('This Anki package does not include a readable collection database.');
}
