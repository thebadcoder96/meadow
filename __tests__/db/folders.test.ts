import {
  createMemoryDeck,
  getMemoryDeckPath,
  listMemoryChildren,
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
