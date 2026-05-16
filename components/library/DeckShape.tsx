import { View } from 'react-native';
import { DeckIcon } from '@/components/DeckIcon';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  color: string;
  emoji?: string | null;
  size?: number;
}

export function DeckShape({ color, emoji, size = 30 }: Props) {
  const { theme } = useTheme();
  const cardW = size;
  const cardH = Math.round(size * 1.13);
  const containerW = cardW + 12;
  const containerH = cardH + 6;

  const layer = (left: number, top: number, opacity: number, rotateDeg: number, isTop = false) => (
    <View
      key={`${left}-${top}`}
      style={{
        position: 'absolute',
        left,
        top,
        width: cardW,
        height: cardH,
        borderRadius: 5,
        borderWidth: 0.6,
        borderColor: 'rgba(0,0,0,0.10)',
        backgroundColor: color,
        opacity,
        transform: [{ rotate: `${rotateDeg}deg` }],
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#211A13',
        shadowOpacity: isTop ? 0.1 : 0,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 1 },
        elevation: isTop ? 1 : 0,
      }}
    >
      {isTop && emoji && (
        <DeckIcon name={emoji} color={theme.bg} size={Math.round(size * 0.42)} strokeWidth={2} />
      )}
    </View>
  );

  return (
    <View style={{ width: containerW, height: containerH }}>
      {layer(12, 6, 0.55, 7, false)}
      {layer(6, 3, 0.8, 3, false)}
      {layer(0, 0, 1, 0, true)}
    </View>
  );
}
