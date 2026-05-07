import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';

interface Props {
  label?: string;
  children?: React.ReactNode;
  source?: string;
}

export function ExplanationPanel({ label = 'Explanation', children, source }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ backgroundColor: theme.warmAccent, borderRadius: 14, padding: 14, marginBottom: 16 }}>
      <Text
        style={{
          fontStyle: 'italic',
          fontSize: 12.5,
          color: '#8A6F38',
          marginBottom: 6,
          letterSpacing: 0.2,
        }}
      >
        — {label}
      </Text>
      {source ? (
        <Markdown
          source={source}
          style={{ fontSize: 13.5, lineHeight: 22, color: '#3A2D14' }}
          boldStyle={{ color: '#1F1610', fontWeight: '600' }}
        />
      ) : (
        children
      )}
    </View>
  );
}
