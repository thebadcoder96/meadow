import { createContext, useState, useEffect, type ReactNode, useMemo, useCallback } from 'react';
import { themes, getTheme, type Theme, type ThemeId } from '@/lib/theme';
import { readSetting, writeSetting } from '@/db/settingsStore';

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
  const [themeId, setThemeIdState] = useState<ThemeId>('meadow');

  useEffect(() => {
    readSetting('theme_id').then((v) => {
      if (v === 'meadow' || v === 'midnight') setThemeIdState(v);
    });
  }, []);

  const setThemeId = useCallback((id: ThemeId) => {
    setThemeIdState(id);
    void writeSetting('theme_id', id);
  }, []);

  const value = useMemo(() => ({ theme: getTheme(themeId), themeId, setThemeId }), [themeId, setThemeId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
