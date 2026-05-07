import { pickVerse, verses } from '@/lib/verses';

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
    expect(counts['Phil 4:13']!).toBeGreaterThan(counts['Jer 29:11']!);
  });
});
