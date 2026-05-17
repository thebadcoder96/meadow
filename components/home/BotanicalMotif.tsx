import { Image, View } from 'react-native';

export type BotanicalMotifKind =
  | 'lavender'
  | 'sunflower'
  | 'sprig'
  | 'rosebud'
  | 'lily'
  | 'daisy'
  | 'forgetMeNot'
  | 'leafCluster'
  | 'vine'
  | 'lavenderSmall'
  | 'todayRestCosmos'
  | 'stampFern'
  | 'stampEucalyptus'
  | 'stampClover'
  | 'stampBluebell'
  | 'stampPoppyPod'
  | 'stampViolet'
  | 'verseOlive'
  | 'verseTwoLeaf'
  | 'verseVine'
  | 'cornerVineA'
  | 'cornerVineB'
  | 'cornerFern'
  | 'leavingPetal'
  | 'closedBud'
  | 'wiltedBell'
  | 'openingTulip'
  | 'freshSprigGreen'
  | 'importGreeting'
  | 'fallingLeaves';

interface Props {
  kind?: BotanicalMotifKind;
  size?: number;
  opacity?: number;
}

const sources = {
  lavender: require('@/assets/botanical-lavender.png'),
  sunflower: require('@/assets/botanical-sunflower.png'),
  sprig: require('@/assets/botanical-sprig.png'),
  rosebud: require('@/assets/botanical-rosebud.png'),
  lily: require('@/assets/botanical-lily-bud.png'),
  daisy: require('@/assets/botanical-daisy.png'),
  forgetMeNot: require('@/assets/botanical-forget-me-not.png'),
  leafCluster: require('@/assets/botanical-leaf-cluster.png'),
  vine: require('@/assets/botanical-vine.png'),
  lavenderSmall: require('@/assets/botanical-lavender-small.png'),
  todayRestCosmos: require('@/assets/botanical-today-rest-cosmos.png'),
  stampFern: require('@/assets/botanical-stamp-fern.png'),
  stampEucalyptus: require('@/assets/botanical-stamp-eucalyptus.png'),
  stampClover: require('@/assets/botanical-stamp-clover.png'),
  stampBluebell: require('@/assets/botanical-stamp-bluebell.png'),
  stampPoppyPod: require('@/assets/botanical-stamp-poppy-pod.png'),
  stampViolet: require('@/assets/botanical-stamp-violet.png'),
  verseOlive: require('@/assets/botanical-verse-olive.png'),
  verseTwoLeaf: require('@/assets/botanical-verse-two-leaf.png'),
  verseVine: require('@/assets/botanical-verse-vine.png'),
  // Placeholders — swap one line each when GPT PNGs land.
  cornerVineA: require('@/assets/botanical-corner-vine-a.png'),
  cornerVineB: require('@/assets/botanical-corner-vine-b.png'),
  cornerFern: require('@/assets/botanical-corner-fern.png'),
  leavingPetal: require('@/assets/botanical-leaving-petal.png'),
  closedBud: require('@/assets/botanical-closed-bud.png'),
  wiltedBell: require('@/assets/botanical-wilted-bell.png'),
  openingTulip: require('@/assets/botanical-opening-tulip.png'),
  freshSprigGreen: require('@/assets/botanical-fresh-sprig-green.png'),
  importGreeting: require('@/assets/botanical-import-greeting.png'),
  fallingLeaves: require('@/assets/botanical-falling-leaves.png'),
};

export function BotanicalMotif({ kind = 'lavender', size = 104, opacity = 1 }: Props) {
  return (
    <View style={{ width: size, height: size, opacity, pointerEvents: 'none' }}>
      <Image source={sources[kind]} style={{ width: size, height: size }} resizeMode="contain" />
    </View>
  );
}
