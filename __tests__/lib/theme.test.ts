import { themes, getTheme } from '@/lib/theme';

describe('theme', () => {
  test('exports Meadow as default', () => {
    expect(themes.meadow.id).toBe('meadow');
    expect(themes.meadow.bg).toBe('#FAF7F0');
    expect(themes.meadow.accent).toBe('#7A9A7E');
  });

  test('exports Midnight', () => {
    expect(themes.midnight.id).toBe('midnight');
    expect(themes.midnight.fontFamily).toBe('grotesk');
  });

  test('getTheme falls back to Meadow for unknown id', () => {
    expect(getTheme('nonexistent').id).toBe('meadow');
  });
});
