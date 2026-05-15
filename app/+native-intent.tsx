export function redirectSystemPath({ path }: { path: string | null; initial: boolean }): string | null | undefined {
  if (!path) return path;
  try {
    const decoded = decodeURIComponent(path);
    if (!/\.meadow($|\?|#)/i.test(decoded)) return path;

    const withoutScheme = decoded.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
    const cleanPath = withoutScheme.split(/[?#]/)[0]!;
    const absolute = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
    const fileUri = `file://${absolute}`;
    return `/import?fileUri=${encodeURIComponent(fileUri)}`;
  } catch {
    return path;
  }
}
