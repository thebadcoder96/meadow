import { View } from 'react-native';
import { BotanicalMotif, type BotanicalMotifKind } from '@/components/home/BotanicalMotif';

interface Props {
  motif: BotanicalMotifKind;
  placement?: 'bottomRight' | 'topLeft';
  size?: number;
  opacity?: number;
  rotation?: number;
}

export function CornerVine({
  motif,
  placement = 'bottomRight',
  size = 60,
  opacity = 0.2,
  rotation = 18,
}: Props) {
  const position =
    placement === 'bottomRight'
      ? { bottom: -10, right: -14, transform: [{ rotate: `${rotation}deg` }] }
      : { top: -14, left: -10, transform: [{ rotate: `${-rotation}deg` }] };

  return (
    <View pointerEvents="none" style={{ position: 'absolute', ...position }}>
      <BotanicalMotif kind={motif} size={size} opacity={opacity} />
    </View>
  );
}
