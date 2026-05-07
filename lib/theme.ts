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
  fontFamily: 'system' | 'serif' | 'grotesk';
  cornerRadius: number;
}

export const themes: Record<ThemeId, Theme> = {
  meadow: {
    id: 'meadow',
    name: 'Meadow',
    bg: '#FAF7F0',
    surface: '#FFFCF4',
    surfaceElevated: '#FCF8EC',
    text: '#3D2E20',
    textMuted: '#8A7A65',
    textTertiary: '#B89B6F',
    border: '#EFE6D2',
    accent: '#7A9A7E',
    accentSoft: 'rgba(122, 154, 126, 0.10)',
    success: '#7A9A7E',
    successSoft: 'rgba(122, 154, 126, 0.15)',
    error: '#C97266',
    errorSoft: 'rgba(201, 114, 102, 0.10)',
    warmAccent: '#F4EBD3',
    fontFamily: 'serif',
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
    fontFamily: 'grotesk',
    cornerRadius: 12,
  },
};

export function getTheme(id: string): Theme {
  return (themes as Record<string, Theme>)[id] ?? themes.meadow;
}
