import { Text, View, type TextStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { tokenizeInline, type InlineToken } from './markdownTokenizer';

export type { InlineToken };
export { tokenizeInline };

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
