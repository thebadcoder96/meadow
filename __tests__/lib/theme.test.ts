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

  test('Midnight color tokens are correct', () => {
    expect(themes.midnight.bg).toBe('#0E0E13');
    expect(themes.midnight.accent).toBe('#9B7EBD');
  });

  test('getTheme returns correct theme on happy path', () => {
    expect(getTheme('meadow')).toBe(themes.meadow);
    expect(getTheme('midnight')).toBe(themes.midnight);
  });
});
