import { Image, View } from 'react-native';

export type CompletionFlowerKind = 'sunflower' | 'rose' | 'lily' | 'daisy' | 'forgetMeNot';

interface Props {
  kind: CompletionFlowerKind;
  size?: number;
  opacity?: number;
}

const sources = {
  sunflower: require('@/assets/completion-sunflower.png'),
  rose: require('@/assets/completion-rose.png'),
  lily: require('@/assets/completion-lily.png'),
  daisy: require('@/assets/completion-daisy.png'),
  forgetMeNot: require('@/assets/completion-forget-me-not.png'),
};

export function CompletionFlower({ kind, size = 132, opacity = 1 }: Props) {
  const height = Math.round(size * 1.18);
  return (
    <View style={{ width: size, height, opacity, pointerEvents: 'none' }}>
      <Image source={sources[kind]} style={{ width: size, height }} resizeMode="contain" />
    </View>
  );
}
