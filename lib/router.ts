// Temporary escape hatch while routes for /settings, /card/new, /deck/[id], /study/all
// are still being added by future tasks. Remove once expo-router's typedRoutes
// generates the full Href union.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyHref = any;
