import { tokenizeInline } from './markdownTokenizer';

export function stripInlineMarkdown(input: string | null | undefined): string {
  if (!input) return '';
  return input
    .split('\n')
    .map((line) => tokenizeInline(line).map((token) => token.text).join(''))
    .join('\n');
}

export function cardPreviewText(input: string | null | undefined): string {
  return stripInlineMarkdown(input)
    .replace(/\{\{c\d+::(.*?)(?:::[^}]*)?\}\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
