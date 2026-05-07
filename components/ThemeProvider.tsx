import { createContext, useState, ReactNode, useMemo } from 'react';
import { themes, getTheme, type Theme, type ThemeId } from '@/lib/theme';

interface ThemeContextValue {
  theme: Theme;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: themes.meadow,
  themeId: 'meadow',
  setThemeId: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>('meadow');

  const value = useMemo(
    () => ({ theme: getTheme(themeId), themeId, setThemeId }),
    [themeId],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
