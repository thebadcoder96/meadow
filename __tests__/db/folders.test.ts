import {
  createMemoryCard,
  createMemoryDeck,
  getMemoryDeckPath,
  listMemoryChildren,
  listMemoryDueDecks,
  moveMemoryDeck,
  reorderMemoryDecks,
  __resetMemoryForTests,
} from '@/db/memoryStore';

describe('memoryStore folders', () => {
  beforeEach(() => __resetMemoryForTests());

  test('listMemoryChildren(null) returns only top-level rows ordered by sortIndex', () => {
    const a = createMemoryDeck({ name: 'A', color: '#000' });
    const b = createMemoryDeck({ name: 'B', color: '#000' });
    const c = createMemoryDeck({ name: 'C', color: '#000', parentId: a });

    const top = listMemoryChildren(null);
    expect(top.map((d) => d.id)).toEqual([b, a]);

    const childrenOfA = listMemoryChildren(a);
    expect(childrenOfA.map((d) => d.id)).toEqual([c]);
  });
});

describe('listMemoryDueDecks', () => {
  beforeEach(() => __resetMemoryForTests());

  test('returns leaf decks with cards, with full breadcrumb', () => {
    const week = createMemoryDeck({ name: 'Wk 1', color: '#000', kind: 'folder' });
    const mon = createMemoryDeck({ name: 'Mon', color: '#000', kind: 'folder', parentId: week });
    const biochem = createMemoryDeck({ name: 'Biochem', color: '#000', parentId: mon });
    createMemoryCard({ deckId: biochem, type: 'basic', front: 'q', back: 'a' });

    const due = listMemoryDueDecks();
    expect(due).toHaveLength(1);
    expect(due[0]!.id).toBe(biochem);
    expect(due[0]!.crumb).toEqual(['Wk 1', 'Mon']);
    expect(due[0]!.newCount).toBe(1);
  });

  test('excludes folders even if they technically have no cards', () => {
    const folder = createMemoryDeck({ name: 'Empty', color: '#000', kind: 'folder' });
    expect(listMemoryDueDecks().find((d) => d.id === folder)).toBeUndefined();
  });
});

describe('moveMemoryDeck', () => {
  beforeEach(() => __resetMemoryForTests());

  test('updates parentId and appends to end of new parent', () => {
    const week = createMemoryDeck({ name: 'Wk 1', color: '#000', kind: 'folder' });
    const a = createMemoryDeck({ name: 'A', color: '#000', parentId: week });
    const b = createMemoryDeck({ name: 'B', color: '#000', parentId: week });
    const loose = createMemoryDeck({ name: 'Loose', color: '#000' });

    moveMemoryDeck(loose, week);

    const children = listMemoryChildren(week);
    expect(children.map((d) => d.id)).toContain(loose);
    const looseAfter = children.find((d) => d.id === loose)!;
    const others = children.filter((d) => d.id !== loose);
    for (const o of others) expect(looseAfter.sortIndex).toBeGreaterThan(o.sortIndex);
  });

  test('throws when moving a folder into its own descendant', () => {
    const top = createMemoryDeck({ name: 'Top', color: '#000', kind: 'folder' });
    const mid = createMemoryDeck({ name: 'Mid', color: '#000', kind: 'folder', parentId: top });
    expect(() => moveMemoryDeck(top, mid)).toThrow(/cycle|loop|descendant/i);
  });

  test('throws when moving a deck into itself', () => {
    const a = createMemoryDeck({ name: 'A', color: '#000', kind: 'folder' });
    expect(() => moveMemoryDeck(a, a)).toThrow(/cycle|loop|self/i);
  });

  test('null parent moves to root', () => {
    const folder = createMemoryDeck({ name: 'F', color: '#000', kind: 'folder' });
    const child = createMemoryDeck({ name: 'C', color: '#000', parentId: folder });
    moveMemoryDeck(child, null);
    const childAfter = [...listMemoryChildren(null)].find((d) => d.id === child);
    expect(childAfter).toBeDefined();
  });
});

describe('createMemoryCard kind enforcement', () => {
  beforeEach(() => __resetMemoryForTests());

  test('throws when target deckId refers to a folder', () => {
    const folder = createMemoryDeck({ name: 'F', color: '#000', kind: 'folder' });
    expect(() =>
      createMemoryCard({ deckId: folder, type: 'basic', front: 'q', back: 'a' }),
    ).toThrow(/folder/i);
  });
});

describe('reorderMemoryDecks scoped by parentId', () => {
  beforeEach(() => __resetMemoryForTests());

  test('only renumbers within the given parent scope', () => {
    const week = createMemoryDeck({ name: 'Wk', color: '#000', kind: 'folder' });
    const a = createMemoryDeck({ name: 'A', color: '#000', parentId: week });
    const b = createMemoryDeck({ name: 'B', color: '#000', parentId: week });
    const c = createMemoryDeck({ name: 'C', color: '#000', parentId: week });
    const top = createMemoryDeck({ name: 'Top', color: '#000' });

    reorderMemoryDecks([c, a, b], week);

    const reordered = listMemoryChildren(week);
    expect(reordered.map((d) => d.id)).toEqual([c, a, b]);

    const topAfter = listMemoryChildren(null);
    expect(topAfter.map((d) => d.id)).toContain(top);
  });
});

describe('getMemoryDeckPath', () => {
  beforeEach(() => __resetMemoryForTests());

  test('returns ancestor chain from root to leaf', () => {
    const week = createMemoryDeck({ name: 'Wk 1', color: '#000', kind: 'folder' });
    const day = createMemoryDeck({ name: 'Mon', color: '#000', kind: 'folder', parentId: week });
    const subject = createMemoryDeck({ name: 'Biochem', color: '#000', parentId: day });

    const path = getMemoryDeckPath(subject);
    expect(path.map((p) => p.name)).toEqual(['Wk 1', 'Mon', 'Biochem']);
  });

  test('returns empty array for unknown id', () => {
    expect(getMemoryDeckPath('does-not-exist')).toEqual([]);
  });
});
