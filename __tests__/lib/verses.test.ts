import { pickEncouragement, pickVerse, verses } from '@/lib/verses';

describe('verses', () => {
  test('returns a verse from the pool', () => {
    const v = pickVerse(new Date('2026-05-07'));
    expect(verses.some((x) => x.ref === v.ref)).toBe(true);
  });

  test('Philippians 4:13 picked more often than others over a year', () => {
    const counts: Record<string, number> = {};
    for (let d = 0; d < 365; d++) {
      const v = pickVerse(new Date(2026, 0, d + 1));
      counts[v.ref] = (counts[v.ref] ?? 0) + 1;
    }
    expect(counts['Philippians 4:13']!).toBeGreaterThan(counts['Psalm 46:5']!);
  });

  test('tap offsets rotate through unique verses instead of repeated weighted copies', () => {
    const date = new Date('2026-05-07');
    const picked = [0, 1, 2].map((offset) => pickEncouragement(date, offset).ref);
    expect(new Set(picked).size).toBe(3);
  });

  test('includes the expanded peace and focus verses', () => {
    expect(verses.some((v) => v.ref === '1 Peter 5:7')).toBe(true);
    expect(verses.some((v) => v.ref === 'James 1:5')).toBe(true);
  });
});
