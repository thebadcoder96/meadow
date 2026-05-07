import { Text, View, type TextStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export type InlineToken =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  | { kind: 'italic'; text: string };

export function tokenizeInline(input: string): InlineToken[] {
  if (!input) return [];
  const tokens: InlineToken[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(input)) !== null) {
    if (match.index > last) tokens.push({ kind: 'text', text: input.slice(last, match.index) });
    if (match[2]) tokens.push({ kind: 'bold', text: match[2] });
    else if (match[3]) tokens.push({ kind: 'italic', text: match[3] });
    last = match.index + match[0].length;
  }
  if (last < input.length) tokens.push({ kind: 'text', text: input.slice(last) });
  return tokens;
}

interface MarkdownProps {
  source: string;
  style?: TextStyle;
  boldStyle?: TextStyle;
  italicStyle?: TextStyle;
}

export function Markdown({ source, style, boldStyle, italicStyle }: MarkdownProps) {
  const { theme } = useTheme();
  const lines = source.split('\n');
  return (
    <View>
      {lines.map((line, lineIdx) => (
        <Text key={lineIdx} style={[{ color: theme.text, fontSize: 15, lineHeight: 24 }, style]}>
          {tokenizeInline(line).map((t, i) => {
            if (t.kind === 'bold') return <Text key={i} style={[{ fontWeight: '600' }, boldStyle]}>{t.text}</Text>;
            if (t.kind === 'italic') return <Text key={i} style={[{ fontStyle: 'italic' }, italicStyle]}>{t.text}</Text>;
            return <Text key={i}>{t.text}</Text>;
          })}
        </Text>
      ))}
    </View>
  );
}
