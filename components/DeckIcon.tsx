import {
  Activity,
  BookOpen,
  Brain,
  ClipboardList,
  Dna,
  GraduationCap,
  HeartPulse,
  Microscope,
  Pill,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react-native';
import { isDeckIconName, type DeckIconName } from '@/lib/deckPresets';

const icons: Record<DeckIconName, LucideIcon> = {
  'book-open': BookOpen,
  'clipboard-list': ClipboardList,
  brain: Brain,
  'heart-pulse': HeartPulse,
  microscope: Microscope,
  dna: Dna,
  pill: Pill,
  stethoscope: Stethoscope,
  activity: Activity,
  'graduation-cap': GraduationCap,
};

interface Props {
  name?: string | null;
  size?: number;
  color: string;
  strokeWidth?: number;
}

export function DeckIcon({ name, size = 19, color, strokeWidth = 1.8 }: Props) {
  const Icon = icons[isDeckIconName(name) ? name : 'book-open'];
  return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
}
