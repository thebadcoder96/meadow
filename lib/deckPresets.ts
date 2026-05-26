export const DECK_ICONS = [
  'book-open',
  'clipboard-list',
  'brain',
  'heart-pulse',
  'microscope',
  'dna',
  'pill',
  'stethoscope',
  'activity',
  'graduation-cap',
] as const;

export type DeckIconName = (typeof DECK_ICONS)[number];

export const DECK_COLORS = [
  '#55785D',
  '#8060A8',
  '#C97266',
  '#C9874E',
  '#B8868B',
  '#7A8FA9',
];

export function isDeckIconName(value: string | null | undefined): value is DeckIconName {
  return DECK_ICONS.includes(value as DeckIconName);
}
