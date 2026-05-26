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

describe('BSB phrasing', () => {
  const findByRef = (ref: string) => verses.find((v) => v.ref === ref);

  test('uses BSB wording for Philippians 4:13', () => {
    expect(findByRef('Philippians 4:13')?.text).toBe(
      'I can do all things through Christ who gives me strength.',
    );
  });

  test('uses BSB wording for Philippians 4:6-7', () => {
    expect(findByRef('Philippians 4:6-7')?.text).toBe('Be anxious for nothing.');
  });

  test('uses LORD (capitalized) where BSB does, not Lord', () => {
    expect(findByRef('Isaiah 40:31')?.text).toBe(
      'Those who wait upon the LORD will renew their strength.',
    );
    expect(findByRef('Proverbs 3:5-6')?.text).toBe(
      'Trust in the LORD with all your heart.',
    );
    expect(findByRef('Psalm 121:2')?.text).toBe('My help comes from the LORD.');
  });

  test('updates Psalm 46:5 phrasing', () => {
    expect(findByRef('Psalm 46:5')?.text).toBe('God is within her; she will not be moved.');
  });

  test('uses BSB wording for 2 Timothy 1:7', () => {
    expect(findByRef('2 Timothy 1:7')?.text).toBe(
      'God has not given us a spirit of fear, but of power, love, and self-control.',
    );
  });

  test('uses BSB wording for Galatians 6:9', () => {
    expect(findByRef('Galatians 6:9')?.text).toBe('Let us not grow weary in well-doing.');
  });

  test('uses BSB wording for James 1:5', () => {
    expect(findByRef('James 1:5')?.text).toBe(
      'If any of you lacks wisdom, he should ask God.',
    );
  });
});
