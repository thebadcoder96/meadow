import { parseMeadowJson } from '@/lib/import/meadowSchema';

describe('meadow import parser', () => {
  test('parses a valid mixed deck', () => {
    const preview = parseMeadowJson(JSON.stringify({
      version: 1,
      deck: { name: 'Renal review', icon: 'stethoscope', color: '#55785D' },
      cards: [
        { type: 'basic', front: 'What is GFR?', back: 'Glomerular filtration rate' },
        { type: 'cloze', clozeText: 'The {{c1::macula densa}} senses sodium chloride.' },
        {
          type: 'mcq',
          stem: 'A patient has flank pain. Which structure is involved?',
          options: ['Ureter', 'Spleen', 'Liver', 'Pancreas'],
          correctIndex: 0,
          explanation: 'Ureteral stones can cause flank pain.',
        },
      ],
    }));

    expect(preview.deckName).toBe('Renal review');
    expect(preview.cardCount).toBe(3);
    expect(preview.byType).toEqual({ basic: 1, cloze: 1, mcq: 1 });
  });

  test('rejects mcq with invalid correctIndex', () => {
    expect(() => parseMeadowJson(JSON.stringify({
      version: 1,
      deck: { name: 'Broken' },
      cards: [
        { type: 'mcq', stem: 'Question', options: ['A', 'B'], correctIndex: 3 },
      ],
    }))).toThrow();
  });

  test('rejects cloze without marker', () => {
    expect(() => parseMeadowJson(JSON.stringify({
      version: 1,
      deck: { name: 'Broken' },
      cards: [
        { type: 'cloze', clozeText: 'No marker here' },
      ],
    }))).toThrow();
  });
});
