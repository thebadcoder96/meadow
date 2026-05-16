import {
  createMemoryDeck,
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
