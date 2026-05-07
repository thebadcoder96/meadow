import { tokenizeInline } from '@/lib/markdownTokenizer';

describe('markdown tokenizer', () => {
  test('plain text', () => {
    expect(tokenizeInline('hello')).toEqual([{ kind: 'text', text: 'hello' }]);
  });

  test('bold', () => {
    expect(tokenizeInline('a **b** c')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'bold', text: 'b' },
      { kind: 'text', text: ' c' },
    ]);
  });

  test('italic', () => {
    expect(tokenizeInline('a *b* c')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'italic', text: 'b' },
      { kind: 'text', text: ' c' },
    ]);
  });

  test('mixed', () => {
    expect(tokenizeInline('**bold** and *italic*')).toEqual([
      { kind: 'bold', text: 'bold' },
      { kind: 'text', text: ' and ' },
      { kind: 'italic', text: 'italic' },
    ]);
  });

  test('empty', () => {
    expect(tokenizeInline('')).toEqual([]);
  });
});
