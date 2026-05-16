import { View } from 'react-native';

interface Props {
  color: string;
  size?: number;
}

function darken(hex: string, amount = 0.28): string {
  const v = hex.replace('#', '');
  if (v.length !== 6) return hex;
  const r = Math.max(0, Math.round(parseInt(v.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(v.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(v.slice(4, 6), 16) * (1 - amount)));
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function FolderShape({ color, size = 42 }: Props) {
  const tabHeight = Math.round(size * 0.18);
  const tabWidth = Math.round(size * 0.48);
  const bodyHeight = Math.round(size * 0.78);
  const total = bodyHeight + tabHeight - 2;

  return (
    <View style={{ width: size, height: total }}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: tabWidth,
          height: tabHeight,
          backgroundColor: darken(color, 0.28),
          borderTopLeftRadius: 4,
          borderTopRightRadius: 5,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: tabHeight - 2,
          width: size,
          height: bodyHeight,
          backgroundColor: color,
          borderRadius: 5,
          borderTopLeftRadius: 2,
          shadowColor: '#211A13',
          shadowOpacity: 0.1,
          shadowRadius: 2,
          shadowOffset: { width: 0, height: 1 },
          elevation: 1,
        }}
      />
    </View>
  );
}
