import { parseCloze } from '@/lib/cloze';

describe('cloze parser', () => {
  test('extracts segments with hidden index', () => {
    const segs = parseCloze('A {{c1::glucose}} into {{c2::pyruvate::3-carbon}}.', 2);
    expect(segs).toEqual([
      { kind: 'text', text: 'A ' },
      { kind: 'reveal', text: 'glucose', n: 1 },
      { kind: 'text', text: ' into ' },
      { kind: 'hidden', text: 'pyruvate', hint: '3-carbon', n: 2 },
      { kind: 'text', text: '.' },
    ]);
  });

  test('returns clozes for null hint correctly', () => {
    const segs = parseCloze('{{c1::A}}', 1);
    expect(segs[0]).toMatchObject({ kind: 'hidden', text: 'A', hint: undefined, n: 1 });
  });
});
