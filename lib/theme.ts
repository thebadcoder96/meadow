export type ThemeId = 'meadow' | 'midnight';

export interface Theme {
  id: ThemeId;
  name: string;
  bg: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textMuted: string;
  textTertiary: string;
  border: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  error: string;
  errorSoft: string;
  warmAccent: string; // amber-cream for explanation panel
  lavender: string;
  lavenderSoft: string;
  sunflower: string;
  flowerInk: string;
  fontFamily: 'system' | 'serif' | 'grotesk';
  fonts: {
    serif: string;
    serifItalic: string;
    serifMedium: string;
    serifSemiBold: string;
    serifBold: string;
    system: undefined;
  };
  cornerRadius: number;
}

const fonts = {
  serif: 'Newsreader_400Regular',
  serifItalic: 'Newsreader_400Regular_Italic',
  serifMedium: 'Newsreader_500Medium',
  serifSemiBold: 'Newsreader_600SemiBold',
  serifBold: 'Newsreader_700Bold',
  system: undefined,
} as const;

export const themes: Record<ThemeId, Theme> = {
  meadow: {
    id: 'meadow',
    name: 'Meadow',
    bg: '#FDF8EE',
    surface: '#FFFDF7',
    surfaceElevated: '#F6EFDF',
    text: '#211A13',
    textMuted: '#706351',
    textTertiary: '#9B815E',
    border: '#E8DCC6',
    accent: '#55785D',
    accentSoft: 'rgba(85, 120, 93, 0.12)',
    success: '#55785D',
    successSoft: 'rgba(85, 120, 93, 0.14)',
    error: '#B85C53',
    errorSoft: 'rgba(184, 92, 83, 0.11)',
    warmAccent: '#F4E6C4',
    lavender: '#8060A8',
    lavenderSoft: 'rgba(128, 96, 168, 0.13)',
    sunflower: '#E5A92E',
    flowerInk: '#6B513B',
    fontFamily: 'serif',
    fonts,
    cornerRadius: 16,
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    bg: '#0E0E13',
    surface: '#1A1A22',
    surfaceElevated: '#22222D',
    text: '#E8E4F0',
    textMuted: '#9C95B0',
    textTertiary: '#6B6480',
    border: '#2D2D3A',
    accent: '#9B7EBD',
    accentSoft: 'rgba(155, 126, 189, 0.15)',
    success: '#7AB89C',
    successSoft: 'rgba(122, 184, 156, 0.15)',
    error: '#E07A87',
    errorSoft: 'rgba(224, 122, 135, 0.15)',
    warmAccent: '#2A2235',
    lavender: '#B498D3',
    lavenderSoft: 'rgba(180, 152, 211, 0.18)',
    sunflower: '#E6B84F',
    flowerInk: '#D9C7B4',
    fontFamily: 'grotesk',
    fonts,
    cornerRadius: 12,
  },
};

export function getTheme(id: string): Theme {
  return (themes as Record<string, Theme>)[id] ?? themes.meadow;
}
