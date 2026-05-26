import { BotanicalMotif, type BotanicalMotifKind } from '@/components/home/BotanicalMotif';

const stamps: BotanicalMotifKind[] = [
  'stampFern',
  'stampEucalyptus',
  'stampClover',
  'stampBluebell',
  'stampPoppyPod',
  'stampViolet',
];

interface Props {
  seed: string;
  sequenceIndex?: number;
  sequenceSeed?: string;
  size?: number;
  opacity?: number;
}

function hashSeed(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function StudyStamp({ seed, sequenceIndex, sequenceSeed, size = 82, opacity = 0.2 }: Props) {
  const offset = hashSeed(sequenceSeed ?? seed) % stamps.length;
  const index = sequenceIndex == null ? hashSeed(seed) : offset + sequenceIndex * 2;
  const kind = stamps[index % stamps.length]!;
  return <BotanicalMotif kind={kind} size={size} opacity={opacity} />;
}
