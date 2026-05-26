import { cardPreviewText, stripInlineMarkdown } from '@/lib/cardText';

describe('card text helpers', () => {
  test('strips inline markdown markers without dropping text', () => {
    expect(stripInlineMarkdown('**renal** blood *flow*')).toBe('renal blood flow');
  });

  test('normalizes cloze markers for compact previews', () => {
    expect(cardPreviewText('The {{c1::loop of Henle::hint}} concentrates urine.')).toBe(
      'The loop of Henle concentrates urine.',
    );
  });
});
