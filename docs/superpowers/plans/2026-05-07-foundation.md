# Plan A · Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the meadow app skeleton so Aleece can manually add basic, cloze, and NBME-style MCQ cards and study them through FSRS in a calm, themed UI.

**Architecture:** Expo (React Native) + TypeScript strict. SQLite via expo-sqlite + Drizzle ORM. Zustand for UI state. expo-router for navigation. nativewind + a small theme system on top. ts-fsrs for spaced repetition. No backend, no sync, no auth — fully offline.

**Tech Stack:** Expo SDK latest, TypeScript strict, Drizzle ORM, expo-sqlite, expo-router, nativewind, react-native-reanimated, react-native-gesture-handler, zustand, ts-fsrs, zod, date-fns, lucide-react-native, jest + ts-jest (unit tests for logic).

**Out of scope (covered in later plans):**
- `.meadow` / `.apkg` / paste imports → Plan B
- Lavender plant growth stages, verse rotation, photo bg, backup/restore, marked-review session summary, TestFlight → Plan C

---

## Task 1: Project Init

**Files:**
- Create: `package.json`, `tsconfig.json`, `app.json`, `babel.config.js`, `metro.config.js`, `.gitignore`, `.eslintrc.json`, `.prettierrc`
- Create: `app/_layout.tsx`, `app/index.tsx`
- Create: `tailwind.config.js`, `nativewind-env.d.ts`, `global.css`

- [ ] **Step 1: Verify working directory**

Run: `pwd`
Expected: `/c/Users/misha/Documents/Code/meadow-beece` (or equivalent absolute path)

- [ ] **Step 2: Install global tools**

Run: `npm install -g eas-cli`
Expected: `eas-cli` available globally. (`expo-cli` is no longer needed; `npx expo` is built into the project.)

- [ ] **Step 3: Scaffold Expo + TypeScript in current directory**

Run: `npx create-expo-app@latest . --template blank-typescript`

If prompted because the directory isn't empty (BUILD_SPEC.md is present), confirm yes.

Expected: project files created. `package.json` shows `expo` dependency. `app.json` exists.

- [ ] **Step 4: Set the project name in package.json and app.json**

Edit `package.json`:

```json
{
  "name": "meadow",
  "version": "0.1.0",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "test": "jest",
    "lint": "eslint . --ext .ts,.tsx"
  }
}
```

Edit `app.json` so `"expo"` block has:

```json
{
  "expo": {
    "name": "meadow",
    "slug": "meadow",
    "scheme": "meadow",
    "version": "0.1.0",
    "orientation": "portrait",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.mishal.meadow"
    },
    "plugins": [
      "expo-router",
      "expo-sqlite"
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

- [ ] **Step 5: Install runtime dependencies**

Run:

```bash
npx expo install expo-router expo-sqlite expo-file-system expo-haptics expo-linear-gradient expo-blur expo-linking expo-font expo-status-bar expo-constants react-native-safe-area-context react-native-screens
```

Run:

```bash
npm install drizzle-orm zustand nativewind react-native-reanimated react-native-gesture-handler lucide-react-native zod date-fns ts-fsrs
```

Run:

```bash
npm install -D drizzle-kit tailwindcss@3.3.2 babel-plugin-module-resolver @types/jest jest jest-expo ts-jest
```

Expected: `npm install` completes with no peer-dep errors.

- [ ] **Step 6: Configure `tsconfig.json` for strict mode + path aliases**

Replace `tsconfig.json` with:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@/components/*": ["./components/*"],
      "@/lib/*": ["./lib/*"],
      "@/db/*": ["./db/*"],
      "@/hooks/*": ["./hooks/*"],
      "@/store/*": ["./store/*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
}
```

- [ ] **Step 7: Configure `babel.config.js`**

Replace `babel.config.js` with:

```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
```

- [ ] **Step 8: Configure nativewind / Tailwind**

Create `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: { extend: {} },
  plugins: [],
};
```

Create `global.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Create `nativewind-env.d.ts`:

```ts
/// <reference types="nativewind/types" />
```

- [ ] **Step 9: Create the root layout (theme provider stub + safe area)**

Create `app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../global.css';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

Create `app/index.tsx`:

```tsx
import { View, Text } from 'react-native';

export default function Home() {
  return (
    <View className="flex-1 items-center justify-center bg-[#FAF7F0]">
      <Text className="text-[#3D2E20] text-xl">meadow — placeholder home</Text>
    </View>
  );
}
```

- [ ] **Step 10: Configure jest**

Create `jest.config.js`:

```javascript
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|drizzle-orm))',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  setupFilesAfterEach: ['<rootDir>/jest.setup.ts'],
};
```

Create `jest.setup.ts`:

```ts
// Add any global test setup here as needed.
```

- [ ] **Step 11: Initialize git + .gitignore**

Run:

```bash
git init
```

Verify `.gitignore` has `.expo/`, `node_modules/`, `dist/`, `.superpowers/`, `*.tsbuildinfo`. Append if missing:

```bash
printf '\n.expo/\n.superpowers/\nnode_modules/\ndist/\n*.tsbuildinfo\n' >> .gitignore
```

- [ ] **Step 12: Smoke test the dev server**

Run: `npx expo start`

Expected: Metro bundler starts, prints a QR code. Open on Aleece's iPhone via Expo Go (or iOS simulator). Verify the placeholder home screen renders ("meadow — placeholder home" text on cream background).

If it crashes: check babel/metro/nativewind config, restart with cache clear: `npx expo start -c`.

Stop the server (Ctrl+C).

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "chore: scaffold Expo app, nativewind, jest, expo-router

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 2: Theme system (Meadow + Midnight)

**Files:**
- Create: `lib/theme.ts`
- Create: `components/ThemeProvider.tsx`
- Create: `hooks/useTheme.ts`
- Create: `__tests__/lib/theme.test.ts`
- Modify: `app/_layout.tsx` (wrap in ThemeProvider)
- Modify: `app/index.tsx` (use theme tokens)

- [ ] **Step 1: Write the failing test for theme tokens**

Create `__tests__/lib/theme.test.ts`:

```ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx jest __tests__/lib/theme.test.ts -v`
Expected: FAIL — `Cannot find module '@/lib/theme'`.

- [ ] **Step 3: Implement theme module**

Create `lib/theme.ts`:

```ts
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
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx jest __tests__/lib/theme.test.ts -v`
Expected: PASS, 3 tests.

- [ ] **Step 5: Implement ThemeProvider context**

Create `components/ThemeProvider.tsx`:

```tsx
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
```

- [ ] **Step 6: Implement useTheme hook**

Create `hooks/useTheme.ts`:

```ts
import { useContext } from 'react';
import { ThemeContext } from '@/components/ThemeProvider';

export function useTheme() {
  return useContext(ThemeContext);
}
```

- [ ] **Step 7: Wire ThemeProvider into root layout**

Modify `app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '@/components/ThemeProvider';
import '../global.css';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

- [ ] **Step 8: Use theme in placeholder home**

Replace `app/index.tsx`:

```tsx
import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export default function Home() {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg }}>
      <Text style={{ color: theme.text, fontSize: 20 }}>meadow</Text>
      <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 6 }}>{theme.name} theme</Text>
    </View>
  );
}
```

- [ ] **Step 9: Smoke test**

Run: `npx expo start`
Expected: home screen shows "meadow" + "Meadow theme" on cream bg, warm-brown text.

Stop the server.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: theme system with Meadow + Midnight, ThemeProvider, useTheme hook

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 3: DB layer (Drizzle + expo-sqlite)

**Files:**
- Create: `db/schema.ts`
- Create: `db/client.ts`
- Create: `db/queries.ts`
- Create: `drizzle.config.ts`
- Create: `db/migrations/` (auto-generated)
- Create: `__tests__/db/schema.test.ts`

- [ ] **Step 1: Write the schema (matches BUILD_SPEC §4)**

Create `db/schema.ts`:

```ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const decks = sqliteTable('decks', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  color: text('color').notNull(),
  emoji: text('emoji'),
  parentId: text('parent_id'),
  ankiDeckId: integer('anki_deck_id'),
  nbmeTimerSeconds: integer('nbme_timer_seconds'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const cards = sqliteTable('cards', {
  id: text('id').primaryKey(),
  deckId: text('deck_id')
    .notNull()
    .references(() => decks.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['basic', 'cloze', 'mcq'] }).notNull(),

  front: text('front'),
  back: text('back'),

  clozeText: text('cloze_text'),
  clozeIndex: integer('cloze_index'),
  clozeExtra: text('cloze_extra'),

  stem: text('stem'),
  options: text('options', { mode: 'json' }).$type<string[]>(),
  correctIndex: integer('correct_index'),
  hint: text('hint'),
  explanation: text('explanation'),

  markedForReview: integer('marked_for_review', { mode: 'boolean' }).default(false),

  topic: text('topic'),
  tags: text('tags', { mode: 'json' }).$type<string[]>(),
  source: text('source'),
  ankiNoteId: integer('anki_note_id'),

  due: integer('due').notNull(),
  stability: real('stability').notNull(),
  difficulty: real('difficulty').notNull(),
  elapsedDays: real('elapsed_days').notNull(),
  scheduledDays: real('scheduled_days').notNull(),
  reps: integer('reps').notNull(),
  lapses: integer('lapses').notNull(),
  state: integer('state').notNull(),
  lastReview: integer('last_review'),

  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const reviews = sqliteTable('reviews', {
  id: text('id').primaryKey(),
  cardId: text('card_id')
    .notNull()
    .references(() => cards.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(),
  reviewedAt: integer('reviewed_at').notNull(),
  duration: integer('duration'),
  timedSeconds: integer('timed_seconds'),
  selectedIndex: integer('selected_index'),
  wasMarked: integer('was_marked', { mode: 'boolean' }).default(false),
  missReason: text('miss_reason', { enum: ['didnt_know', 'misread', 'second_guessed'] }),
  spokenAnswer: text('spoken_answer'),
  matchScore: real('match_score'),
});

export const media = sqliteTable('media', {
  id: text('id').primaryKey(),
  filename: text('filename').notNull(),
  localPath: text('local_path').notNull(),
  mimeType: text('mime_type').notNull(),
  bytes: integer('bytes').notNull(),
  createdAt: integer('created_at').notNull(),
});

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export type Deck = typeof decks.$inferSelect;
export type NewDeck = typeof decks.$inferInsert;
export type Card = typeof cards.$inferSelect;
export type NewCard = typeof cards.$inferInsert;
export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;
```

- [ ] **Step 2: Configure drizzle-kit for migration generation**

Create `drizzle.config.ts`:

```ts
import type { Config } from 'drizzle-kit';

export default {
  schema: './db/schema.ts',
  out: './db/migrations',
  dialect: 'sqlite',
  driver: 'expo',
} satisfies Config;
```

- [ ] **Step 3: Generate the initial migration**

Run: `npx drizzle-kit generate`
Expected: creates `db/migrations/0000_*.sql` plus `db/migrations/meta/_journal.json`.

- [ ] **Step 4: Implement the SQLite client + migration runner**

Create `db/client.ts`:

```ts
import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from './migrations/migrations';
import * as schema from './schema';

const expoDb = openDatabaseSync('meadow.db', { enableChangeListener: true });

export const db = drizzle(expoDb, { schema });

export async function runMigrations() {
  await migrate(db, migrations);
}
```

- [ ] **Step 5: Run migrations on app boot**

Modify `app/_layout.tsx` — add a useEffect that calls `runMigrations()` once:

```tsx
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '@/components/ThemeProvider';
import { runMigrations } from '@/db/client';
import '../global.css';

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    runMigrations()
      .then(() => setReady(true))
      .catch((err) => {
        console.error('Migration failed:', err);
      });
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAF7F0' }}>
        <ActivityIndicator color="#7A9A7E" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

- [ ] **Step 6: Implement query helpers**

Create `db/queries.ts`:

```ts
import { eq, sql, asc, desc, and, lte } from 'drizzle-orm';
import { db } from './client';
import { decks, cards, reviews, type Deck, type NewDeck, type Card, type NewCard, type NewReview } from './schema';

export async function listDecks(): Promise<Array<Deck & { dueCount: number; newCount: number }>> {
  const now = Date.now();
  const rows = await db
    .select({
      deck: decks,
      dueCount: sql<number>`(SELECT COUNT(*) FROM ${cards} WHERE ${cards.deckId} = ${decks.id} AND ${cards.due} <= ${now} AND ${cards.state} != 0)`.as('due'),
      newCount: sql<number>`(SELECT COUNT(*) FROM ${cards} WHERE ${cards.deckId} = ${decks.id} AND ${cards.state} = 0)`.as('new'),
    })
    .from(decks)
    .orderBy(asc(decks.name));
  return rows.map((r) => ({ ...r.deck, dueCount: r.dueCount, newCount: r.newCount }));
}

export async function createDeck(input: Omit<NewDeck, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.insert(decks).values({ ...input, id, createdAt: now, updatedAt: now });
  return id;
}

export async function getDeck(id: string): Promise<Deck | undefined> {
  const rows = await db.select().from(decks).where(eq(decks.id, id)).limit(1);
  return rows[0];
}

export async function createCard(input: Omit<NewCard, 'id' | 'createdAt' | 'updatedAt' | 'due' | 'stability' | 'difficulty' | 'elapsedDays' | 'scheduledDays' | 'reps' | 'lapses' | 'state'>): Promise<string> {
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.insert(cards).values({
    ...input,
    id,
    due: now,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    state: 0, // new
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

export async function listCardsInDeck(deckId: string): Promise<Card[]> {
  return db.select().from(cards).where(eq(cards.deckId, deckId)).orderBy(asc(cards.createdAt));
}

export async function getDueCardsForDeck(deckId: string, limit = 100): Promise<Card[]> {
  const now = Date.now();
  return db
    .select()
    .from(cards)
    .where(and(eq(cards.deckId, deckId), lte(cards.due, now)))
    .orderBy(asc(cards.due))
    .limit(limit);
}

export async function getAllDueCards(limit = 200): Promise<Card[]> {
  const now = Date.now();
  return db.select().from(cards).where(lte(cards.due, now)).orderBy(asc(cards.due)).limit(limit);
}

export async function updateCardSchedule(
  cardId: string,
  patch: Partial<Pick<Card, 'due' | 'stability' | 'difficulty' | 'elapsedDays' | 'scheduledDays' | 'reps' | 'lapses' | 'state' | 'lastReview' | 'updatedAt'>>,
): Promise<void> {
  await db.update(cards).set({ ...patch, updatedAt: Date.now() }).where(eq(cards.id, cardId));
}

export async function appendReview(input: Omit<NewReview, 'id'>): Promise<void> {
  const id = crypto.randomUUID();
  await db.insert(reviews).values({ ...input, id });
}

export async function getStuckCards(deckId: string, threshold = 3): Promise<Card[]> {
  return db
    .select()
    .from(cards)
    .where(and(eq(cards.deckId, deckId), sql`${cards.lapses} >= ${threshold}`))
    .orderBy(desc(cards.lapses))
    .limit(5);
}
```

- [ ] **Step 7: Add unit test for schema types compile-check**

Create `__tests__/db/schema.test.ts`:

```ts
import type { Deck, NewDeck, Card, NewCard, Review, NewReview } from '@/db/schema';

describe('db schema types', () => {
  test('NewCard requires the right shape', () => {
    const sample: NewCard = {
      id: 'x',
      deckId: 'd',
      type: 'basic',
      front: 'Q',
      back: 'A',
      due: 0,
      stability: 0,
      difficulty: 0,
      elapsedDays: 0,
      scheduledDays: 0,
      reps: 0,
      lapses: 0,
      state: 0,
      createdAt: 0,
      updatedAt: 0,
    };
    expect(sample.type).toBe('basic');
  });

  test('Deck row includes color', () => {
    const sample: NewDeck = {
      id: 'x',
      name: 'Test',
      color: '#7A9A7E',
      createdAt: 0,
      updatedAt: 0,
    };
    expect(sample.color).toBe('#7A9A7E');
  });

  test('Review accepts missReason enum', () => {
    const sample: NewReview = {
      cardId: 'c',
      rating: 3,
      reviewedAt: 0,
      missReason: 'misread',
    };
    expect(sample.missReason).toBe('misread');
  });
});
```

- [ ] **Step 8: Run tests**

Run: `npx jest __tests__/db -v`
Expected: PASS, 3 tests (these are compile-check style — failure would surface as TS errors).

- [ ] **Step 9: Smoke test on device**

Run: `npx expo start`
Expected: app loads past the activity-indicator splash (migrations ran). Metro logs no errors.

If migrations fail: check `db/migrations/migrations.js` exists and exports `default`. If not, run `npx drizzle-kit generate` again, then verify the `_journal.json` has at least one entry.

Stop the server.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: db layer with Drizzle schema, migrations, query helpers

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 4: Home screen — calm layout

**Files:**
- Create: `components/ui/Button.tsx`
- Create: `components/home/Header.tsx`
- Create: `components/home/VerseStrip.tsx`
- Create: `components/home/DeckRow.tsx`
- Create: `components/home/GardenCard.tsx`
- Create: `lib/verses.ts`
- Create: `__tests__/lib/verses.test.ts`
- Modify: `app/index.tsx`

- [ ] **Step 1: Verse rotation logic**

Create `lib/verses.ts`:

```ts
export interface Verse {
  text: string;
  ref: string;
  weight: number; // higher = picked more often
}

export const verses: Verse[] = [
  { text: 'I can do all things through Christ who strengthens me.', ref: 'Phil 4:13', weight: 5 },
  { text: 'For I know the plans I have for you, declares the Lord.', ref: 'Jer 29:11', weight: 1 },
  { text: 'God is within her, she will not fall.', ref: 'Psalm 46:5', weight: 1 },
  { text: 'They will run and not grow weary.', ref: 'Isaiah 40:31', weight: 1 },
  { text: 'Trust in the Lord with all your heart.', ref: 'Proverbs 3:5-6', weight: 1 },
];

export function pickVerse(date: Date = new Date(), pool: Verse[] = verses): Verse {
  const weighted: Verse[] = [];
  for (const v of pool) for (let i = 0; i < v.weight; i++) weighted.push(v);
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  const safeIdx = ((dayOfYear % weighted.length) + weighted.length) % weighted.length;
  return weighted[safeIdx]!;
}
```

- [ ] **Step 2: Test verse rotation**

Create `__tests__/lib/verses.test.ts`:

```ts
import { pickVerse, verses } from '@/lib/verses';

describe('verses', () => {
  test('returns a verse from the pool', () => {
    const v = pickVerse(new Date('2026-05-07'));
    expect(verses.some((x) => x.ref === v.ref)).toBe(true);
  });

  test('Philippians 4:13 picked more often than others over a year', () => {
    const counts: Record<string, number> = {};
    for (let d = 0; d < 365; d++) {
      const v = pickVerse(new Date(2026, 0, d + 1));
      counts[v.ref] = (counts[v.ref] ?? 0) + 1;
    }
    expect(counts['Phil 4:13']!).toBeGreaterThan(counts['Jer 29:11']!);
  });
});
```

Run: `npx jest __tests__/lib/verses.test.ts -v`
Expected: PASS, 2 tests.

- [ ] **Step 3: Reusable Button primitive**

Create `components/ui/Button.tsx`:

```tsx
import { Pressable, Text, type PressableProps, type ViewStyle, type TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

interface Props extends PressableProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'sm';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({ label, variant = 'primary', size = 'md', style, textStyle, onPress, ...rest }: Props) {
  const { theme } = useTheme();

  const bg = variant === 'primary' ? theme.accent : variant === 'secondary' ? 'transparent' : 'transparent';
  const borderColor = variant === 'secondary' ? theme.accent : 'transparent';
  const fg = variant === 'primary' ? theme.bg : theme.text;
  const padV = size === 'sm' ? 8 : 12;
  const padH = size === 'sm' ? 14 : 18;

  return (
    <Pressable
      onPress={(e) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(e);
      }}
      style={[
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'secondary' ? 1.5 : 0,
          borderRadius: 12,
          paddingVertical: padV,
          paddingHorizontal: padH,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      {...rest}
    >
      <Text style={[{ color: fg, fontSize: 14, fontWeight: '600', letterSpacing: 0.3 }, textStyle]}>{label}</Text>
    </Pressable>
  );
}
```

- [ ] **Step 4: Header (settings gear + sage-filled `+`)**

Create `components/home/Header.tsx`:

```tsx
import { View, Pressable } from 'react-native';
import { Settings, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

export function Header() {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, paddingVertical: 6 }}>
      <Pressable
        accessibilityLabel="Settings"
        onPress={() => {
          Haptics.selectionAsync();
          router.push('/settings');
        }}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: theme.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Settings size={20} color={theme.text} strokeWidth={1.6} />
      </Pressable>

      <Pressable
        accessibilityLabel="Add card"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push('/card/new');
        }}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: theme.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Plus size={20} color={theme.bg} strokeWidth={2} />
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 5: Verse strip**

Create `components/home/VerseStrip.tsx`:

```tsx
import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { pickVerse } from '@/lib/verses';

export function VerseStrip() {
  const { theme } = useTheme();
  const verse = pickVerse();
  return (
    <View style={{ paddingVertical: 4, paddingHorizontal: 8, marginBottom: 18 }}>
      <Text
        style={{
          textAlign: 'center',
          color: theme.textMuted,
          fontStyle: 'italic',
          fontSize: 12,
          lineHeight: 17,
        }}
      >
        "{verse.text}" · {verse.ref}
      </Text>
    </View>
  );
}
```

- [ ] **Step 6: Deck row**

Create `components/home/DeckRow.tsx`:

```tsx
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

interface Props {
  id: string;
  name: string;
  emoji?: string | null;
  dueCount: number;
  newCount: number;
}

export function DeckRow({ id, name, emoji, dueCount, newCount }: Props) {
  const { theme } = useTheme();
  const router = useRouter();

  const subParts: string[] = [];
  if (newCount > 0) subParts.push(`${newCount} new`);
  if (dueCount === 0 && newCount === 0) subParts.push('all caught up');

  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        router.push(`/deck/${id}`);
      }}
      style={{
        backgroundColor: theme.surface,
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ fontSize: 14.5, fontWeight: '500', color: theme.text }}>
          {emoji ? `${emoji} ` : ''}
          {name}
        </Text>
        <Text style={{ fontSize: 11.5, color: theme.textMuted }}>{dueCount} due</Text>
      </View>
      {subParts.length > 0 && (
        <Text style={{ fontSize: 11.5, color: theme.textTertiary, marginTop: 4 }}>{subParts.join(' · ')}</Text>
      )}
    </Pressable>
  );
}
```

- [ ] **Step 7: Garden Card (static plant + count + Start)**

Create `components/home/GardenCard.tsx`:

```tsx
import { View, Text, Pressable } from 'react-native';
import Svg, { Line, Ellipse } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

interface Props {
  totalDue: number;
  estimatedMinutes: number;
  overdueFromYesterday: number;
}

export function GardenCard({ totalDue, estimatedMinutes, overdueFromYesterday }: Props) {
  const { theme } = useTheme();
  const router = useRouter();

  const onStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/study/all');
  };

  return (
    <View
      style={{
        backgroundColor: theme.successSoft,
        borderRadius: 18,
        padding: 14,
        marginTop: 'auto',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {/* Static lavender plant — growth stages come in Plan C */}
        <Svg width={36} height={50} viewBox="0 0 36 50">
          <Line x1="18" y1="50" x2="18" y2="28" stroke={theme.accent} strokeWidth={2} />
          <Ellipse cx="18" cy="22" rx="3.5" ry="8" fill="#A083C2" opacity={0.85} />
          <Ellipse cx="14" cy="28" rx="2.5" ry="5" fill="#9B7EBD" opacity={0.7} />
          <Ellipse cx="22" cy="28" rx="2.5" ry="5" fill="#9B7EBD" opacity={0.7} />
        </Svg>

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '500', color: theme.text, letterSpacing: 0.2 }}>
            {totalDue} due · ~{estimatedMinutes} min
          </Text>
          {overdueFromYesterday > 0 && (
            <Text style={{ fontSize: 11.5, color: theme.textMuted, marginTop: 2 }}>
              {overdueFromYesterday} from yesterday
            </Text>
          )}
        </View>

        <Pressable
          onPress={onStart}
          style={{
            backgroundColor: theme.accent,
            borderRadius: 12,
            paddingVertical: 10,
            paddingHorizontal: 22,
          }}
          accessibilityLabel="Start study session"
        >
          <Text style={{ color: theme.bg, fontSize: 14, fontWeight: '600', letterSpacing: 0.3 }}>Start</Text>
        </Pressable>
      </View>
    </View>
  );
}
```

- [ ] **Step 8: Wire home screen**

Replace `app/index.tsx`:

```tsx
import { useEffect, useState, useCallback } from 'react';
import { View, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { Header } from '@/components/home/Header';
import { VerseStrip } from '@/components/home/VerseStrip';
import { DeckRow } from '@/components/home/DeckRow';
import { GardenCard } from '@/components/home/GardenCard';
import { listDecks } from '@/db/queries';

interface DeckRow {
  id: string;
  name: string;
  emoji: string | null;
  dueCount: number;
  newCount: number;
}

export default function Home() {
  const { theme } = useTheme();
  const [decks, setDecks] = useState<DeckRow[]>([]);

  const refresh = useCallback(async () => {
    const rows = await listDecks();
    setDecks(rows.map((r) => ({ id: r.id, name: r.name, emoji: r.emoji, dueCount: r.dueCount, newCount: r.newCount })));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const totalDue = decks.reduce((s, d) => s + d.dueCount, 0);
  const estimatedMinutes = Math.max(1, Math.round(totalDue * 0.5)); // ~30s per card heuristic

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <Header />
        <VerseStrip />

        <Text
          style={{
            fontSize: 10,
            textTransform: 'uppercase',
            letterSpacing: 1.4,
            color: theme.textMuted,
            marginBottom: 10,
            fontWeight: '600',
          }}
        >
          Your decks
        </Text>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }}>
          {decks.length === 0 ? (
            <View style={{ paddingVertical: 24 }}>
              <Text style={{ color: theme.textMuted, fontStyle: 'italic', textAlign: 'center' }}>
                No decks yet. Tap + to add a card.
              </Text>
            </View>
          ) : (
            decks.map((d) => <DeckRow key={d.id} {...d} />)
          )}
        </ScrollView>

        <GardenCard totalDue={totalDue} estimatedMinutes={estimatedMinutes} overdueFromYesterday={0} />
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 9: Smoke test on device**

Run: `npx expo start`
Expected: home screen renders with header (gear + sage `+`), verse strip ("I can do all things through Christ..."), "Your decks" label, empty-state message ("No decks yet. Tap + to add a card."), Garden Card at the bottom with plant + "0 due · ~1 min" + Start button.

If routes for `/settings`, `/card/new`, `/study/all`, or `/deck/[id]` don't exist, the buttons throw — that's fine, they'll be wired in subsequent tasks.

Stop the server.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: home screen with header, verse strip, decks list, Garden Card

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 5: Add Deck flow (modal)

**Files:**
- Create: `app/deck/new.tsx`
- Create: `lib/deckPresets.ts` (curated palette + emoji list)
- Modify: `app/_layout.tsx` (register modal route)

- [ ] **Step 1: Curated emoji + color presets**

Create `lib/deckPresets.ts`:

```ts
export const DECK_EMOJIS = ['🧬', '💊', '📘', '🦠', '🩺', '🧠', '🔬', '🩻', '🫀', '🫁', '⚕️', '✨'];

export const DECK_COLORS = [
  '#7A9A7E', // sage
  '#C97266', // coral
  '#C9874E', // amber
  '#A083C2', // lavender
  '#B8868B', // dusty rose
  '#7A8FA9', // dusty blue
];
```

- [ ] **Step 2: Modal screen registration**

Modify `app/_layout.tsx` — the Stack now needs the modal route. Replace the `<Stack>` block:

```tsx
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="index" />
  <Stack.Screen name="deck/new" options={{ presentation: 'modal', headerShown: false }} />
</Stack>
```

- [ ] **Step 3: Build the Add Deck modal**

Create `app/deck/new.tsx`:

```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { DECK_EMOJIS, DECK_COLORS } from '@/lib/deckPresets';
import { createDeck } from '@/db/queries';
import * as Haptics from 'expo-haptics';

export default function NewDeck() {
  const { theme } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState<string>(DECK_EMOJIS[0]!);
  const [color, setColor] = useState<string>(DECK_COLORS[0]!);
  const [saving, setSaving] = useState(false);

  const canSave = name.trim().length > 0 && !saving;

  const onSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await createDeck({ name: name.trim(), emoji, color });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err) {
      console.error('createDeck failed:', err);
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.surfaceElevated }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <Pressable onPress={() => router.back()} accessibilityLabel="Cancel">
            <Text style={{ fontSize: 14, color: theme.textMuted, fontWeight: '500' }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontSize: 16, fontWeight: '500', color: theme.text }}>New deck</Text>
          <Pressable
            onPress={onSave}
            disabled={!canSave}
            style={{
              backgroundColor: canSave ? theme.accent : theme.accentSoft,
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 999,
              opacity: canSave ? 1 : 0.6,
            }}
            accessibilityLabel="Save deck"
          >
            <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>Save</Text>
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 6 }}>Name</Text>
          <TextInput
            autoFocus
            value={name}
            onChangeText={setName}
            placeholder="e.g. Glycolysis"
            placeholderTextColor={theme.textTertiary}
            style={{
              backgroundColor: theme.bg,
              borderWidth: 1.5,
              borderColor: theme.border,
              borderRadius: 10,
              paddingVertical: 10,
              paddingHorizontal: 12,
              fontSize: 14,
              color: theme.text,
              marginBottom: 14,
            }}
            returnKeyType="done"
            onSubmitEditing={onSave}
          />

          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 8 }}>Emoji</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {DECK_EMOJIS.map((e) => (
              <Pressable
                key={e}
                onPress={() => {
                  Haptics.selectionAsync();
                  setEmoji(e);
                }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: e === emoji ? theme.accentSoft : theme.bg,
                  borderWidth: 1.5,
                  borderColor: e === emoji ? theme.accent : theme.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 20 }}>{e}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 8 }}>Color</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {DECK_COLORS.map((c) => (
              <Pressable
                key={c}
                onPress={() => {
                  Haptics.selectionAsync();
                  setColor(c);
                }}
                accessibilityLabel={`Color ${c}`}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: c,
                  borderWidth: c === color ? 3 : 0,
                  borderColor: theme.text,
                }}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 4: Smoke test**

Run: `npx expo start`. From the home screen, the `+` button currently routes to `/card/new` (which 404s). Temporarily change `Header.tsx` to push to `/deck/new` instead, OR add a long-press fallback. For this task: just open the URL directly via deep link or temporarily change the `+` target.

Verify the modal slides up. Type a name. Pick an emoji and color. Tap Save. Expect to return to Home and see the new deck row.

If you changed the `+` target temporarily, restore it to `/card/new` after testing.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add-deck modal with name, emoji, color pickers

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 6: Deck detail screen

**Files:**
- Create: `app/deck/[id].tsx`

- [ ] **Step 1: Register the deck detail route**

Modify `app/_layout.tsx` — add the screen registration:

```tsx
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="index" />
  <Stack.Screen name="deck/new" options={{ presentation: 'modal', headerShown: false }} />
  <Stack.Screen name="deck/[id]" />
</Stack>
```

- [ ] **Step 2: Implement the screen**

Create `app/deck/[id].tsx`:

```tsx
import { useCallback, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { getDeck, listCardsInDeck } from '@/db/queries';
import type { Deck, Card } from '@/db/schema';
import * as Haptics from 'expo-haptics';

export default function DeckDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [cards, setCards] = useState<Card[]>([]);

  const refresh = useCallback(async () => {
    if (!id) return;
    const d = await getDeck(id);
    if (d) setDeck(d);
    setCards(await listCardsInDeck(id));
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (!deck) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const dueNow = cards.filter((c) => c.due <= Date.now()).length;
  const newCards = cards.filter((c) => c.state === 0).length;
  const byType = {
    basic: cards.filter((c) => c.type === 'basic').length,
    cloze: cards.filter((c) => c.type === 'cloze').length,
    mcq: cards.filter((c) => c.type === 'mcq').length,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <Pressable onPress={() => router.back()} style={{ marginBottom: 12, marginTop: 4 }} accessibilityLabel="Back">
          <ChevronLeft color={theme.text} size={28} />
        </Pressable>

        <Text style={{ fontSize: 28, color: theme.text, marginBottom: 4 }}>
          {deck.emoji ? `${deck.emoji} ` : ''}
          {deck.name}
        </Text>
        <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 16 }}>
          {cards.length} cards · {byType.mcq} MCQ · {byType.cloze} cloze · {byType.basic} basic
        </Text>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push(`/study/${id}`);
          }}
          disabled={dueNow === 0 && newCards === 0}
          style={{
            backgroundColor: theme.accent,
            paddingVertical: 12,
            borderRadius: 12,
            alignItems: 'center',
            marginBottom: 18,
            opacity: dueNow === 0 && newCards === 0 ? 0.5 : 1,
          }}
          accessibilityLabel="Study this deck"
        >
          <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>
            Study {dueNow > 0 ? `${dueNow} due` : `${newCards} new`}
          </Text>
        </Pressable>

        <Text
          style={{
            fontSize: 10,
            textTransform: 'uppercase',
            letterSpacing: 1.4,
            color: theme.textMuted,
            marginBottom: 10,
            fontWeight: '600',
          }}
        >
          All cards
        </Text>

        <ScrollView style={{ flex: 1 }}>
          {cards.length === 0 ? (
            <Text style={{ color: theme.textMuted, fontStyle: 'italic', textAlign: 'center', paddingVertical: 24 }}>
              No cards yet. Tap + to add one.
            </Text>
          ) : (
            cards.map((c) => (
              <View
                key={c.id}
                style={{
                  backgroundColor: theme.surface,
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 6,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
              >
                <Text style={{ fontSize: 9.5, fontWeight: '700', letterSpacing: 0.5, color: theme.accent, textTransform: 'uppercase', marginBottom: 4 }}>
                  {c.type}
                </Text>
                <Text style={{ fontSize: 13, color: theme.text }} numberOfLines={2}>
                  {c.type === 'basic' ? c.front : c.type === 'cloze' ? c.clozeText : c.stem}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 3: Smoke test**

Run: `npx expo start`. Tap a deck row from home. Verify deck detail shows: deck name + emoji, card count breakdown, Study button (disabled if no cards), empty-state for cards list.

Stop the server.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: deck detail screen with card list and Study CTA

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 7: Fast Add Card form

**Files:**
- Create: `store/settings.ts` (zustand — last-used deck + card type)
- Create: `components/SegmentedControl.tsx`
- Create: `components/DeckPicker.tsx` (inline expandable picker)
- Create: `app/card/new.tsx`
- Modify: `app/_layout.tsx` (register modal route)

- [ ] **Step 1: Settings store (last-used deck + type)**

Create `store/settings.ts`:

```ts
import { create } from 'zustand';

export type CardType = 'basic' | 'cloze' | 'mcq';

interface SettingsState {
  lastDeckId: string | null;
  lastCardType: CardType;
  addAnother: boolean;
  setLastDeckId: (id: string) => void;
  setLastCardType: (t: CardType) => void;
  setAddAnother: (b: boolean) => void;
}

export const useSettings = create<SettingsState>((set) => ({
  lastDeckId: null,
  lastCardType: 'basic',
  addAnother: true,
  setLastDeckId: (id) => set({ lastDeckId: id }),
  setLastCardType: (t) => set({ lastCardType: t }),
  setAddAnother: (b) => set({ addAnother: b }),
}));
```

- [ ] **Step 2: Segmented control primitive**

Create `components/SegmentedControl.tsx`:

```tsx
import { View, Pressable, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

interface Props<T extends string> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}

export function SegmentedControl<T extends string>({ value, options, onChange }: Props<T>) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.accentSoft,
        borderRadius: 10,
        padding: 3,
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              Haptics.selectionAsync();
              onChange(opt.value);
            }}
            style={{
              flex: 1,
              paddingVertical: 7,
              paddingHorizontal: 4,
              borderRadius: 8,
              backgroundColor: active ? theme.bg : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: active ? '600' : '500', color: active ? theme.text : theme.textMuted }}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
```

- [ ] **Step 3: Inline deck picker**

Create `components/DeckPicker.tsx`:

```tsx
import { useState, useCallback } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { ChevronRight, ChevronDown } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { listDecks } from '@/db/queries';
import * as Haptics from 'expo-haptics';

interface Deck {
  id: string;
  name: string;
  emoji: string | null;
}

interface Props {
  selectedId: string | null;
  onSelect: (deck: Deck) => void;
}

export function DeckPicker({ selectedId, onSelect }: Props) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [decks, setDecks] = useState<Deck[]>([]);
  const [selected, setSelected] = useState<Deck | null>(null);

  const refresh = useCallback(async () => {
    const rows = await listDecks();
    const mapped = rows.map((r) => ({ id: r.id, name: r.name, emoji: r.emoji }));
    setDecks(mapped);
    if (selectedId) {
      const found = mapped.find((d) => d.id === selectedId);
      if (found) setSelected(found);
    } else if (mapped[0]) {
      setSelected(mapped[0]);
      onSelect(mapped[0]);
    }
  }, [selectedId, onSelect]);

  const toggle = () => {
    Haptics.selectionAsync();
    if (!open) refresh();
    setOpen((o) => !o);
  };

  return (
    <View style={{ marginBottom: 14 }}>
      <Pressable
        onPress={toggle}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: theme.bg,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 10,
          paddingVertical: 9,
          paddingHorizontal: 13,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginRight: 6 }}>
            Deck
          </Text>
          <Text style={{ fontSize: 13.5, color: theme.text }}>
            {selected ? `${selected.emoji ? selected.emoji + ' ' : ''}${selected.name}` : 'Pick a deck'}
          </Text>
        </View>
        {open ? <ChevronDown size={14} color={theme.textTertiary} /> : <ChevronRight size={14} color={theme.textTertiary} />}
      </Pressable>

      {open && (
        <ScrollView style={{ marginTop: 6, maxHeight: 160 }} keyboardShouldPersistTaps="handled">
          {decks.map((d) => (
            <Pressable
              key={d.id}
              onPress={() => {
                Haptics.selectionAsync();
                setSelected(d);
                onSelect(d);
                setOpen(false);
              }}
              style={{
                paddingVertical: 9,
                paddingHorizontal: 13,
                backgroundColor: d.id === selected?.id ? theme.accentSoft : theme.bg,
                borderRadius: 8,
                marginBottom: 4,
              }}
            >
              <Text style={{ fontSize: 13.5, color: theme.text }}>
                {d.emoji ? `${d.emoji} ` : ''}
                {d.name}
              </Text>
            </Pressable>
          ))}
          {decks.length === 0 && (
            <Text style={{ fontSize: 12, color: theme.textMuted, fontStyle: 'italic', padding: 10 }}>
              No decks. Create one first.
            </Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}
```

- [ ] **Step 4: Register modal route**

Modify `app/_layout.tsx` — add the `card/new` modal screen:

```tsx
<Stack screenOptions={{ headerShown: false }}>
  <Stack.Screen name="index" />
  <Stack.Screen name="deck/new" options={{ presentation: 'modal', headerShown: false }} />
  <Stack.Screen name="deck/[id]" />
  <Stack.Screen name="card/new" options={{ presentation: 'modal', headerShown: false }} />
</Stack>
```

- [ ] **Step 5: Build the Add Card screen**

Create `app/card/new.tsx`:

```tsx
import { useState, useRef } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { SegmentedControl } from '@/components/SegmentedControl';
import { DeckPicker } from '@/components/DeckPicker';
import { useSettings, type CardType } from '@/store/settings';
import { createCard } from '@/db/queries';
import * as Haptics from 'expo-haptics';

export default function NewCard() {
  const { theme } = useTheme();
  const router = useRouter();
  const { lastDeckId, lastCardType, addAnother, setLastDeckId, setLastCardType, setAddAnother } = useSettings();

  const [type, setType] = useState<CardType>(lastCardType);
  const [deckId, setDeckId] = useState<string | null>(lastDeckId);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [clozeText, setClozeText] = useState('');
  const [clozeExtra, setClozeExtra] = useState('');
  const [stem, setStem] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const [explanation, setExplanation] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [saving, setSaving] = useState(false);

  const clozeInputRef = useRef<TextInput | null>(null);

  const valid = (() => {
    if (!deckId) return false;
    if (type === 'basic') return front.trim().length > 0 && back.trim().length > 0;
    if (type === 'cloze') return clozeText.includes('{{c1::') || clozeText.includes('{{c2::') || clozeText.includes('{{c3::');
    if (type === 'mcq') return stem.trim().length > 0 && options.filter((o) => o.trim().length > 0).length >= 2 && correctIndex !== null;
    return false;
  })();

  const reset = () => {
    setFront('');
    setBack('');
    setClozeText('');
    setClozeExtra('');
    setStem('');
    setOptions(['', '', '', '', '']);
    setCorrectIndex(null);
    setHint('');
    setExplanation('');
    setShowHint(false);
    setShowExplanation(false);
  };

  const onSave = async () => {
    if (!valid || !deckId || saving) return;
    setSaving(true);
    try {
      if (type === 'basic') {
        await createCard({ deckId, type: 'basic', front: front.trim(), back: back.trim() });
      } else if (type === 'cloze') {
        await createCard({ deckId, type: 'cloze', clozeText: clozeText.trim(), clozeIndex: 1, clozeExtra: clozeExtra.trim() || null });
      } else {
        const cleaned = options.map((o) => o.trim()).filter((o) => o.length > 0);
        await createCard({
          deckId,
          type: 'mcq',
          stem: stem.trim(),
          options: cleaned,
          correctIndex: correctIndex!,
          hint: hint.trim() || null,
          explanation: explanation.trim() || null,
        });
      }
      setLastDeckId(deckId);
      setLastCardType(type);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (addAnother) {
        reset();
        setSaving(false);
      } else {
        router.back();
      }
    } catch (err) {
      console.error('createCard failed:', err);
      setSaving(false);
    }
  };

  const insertCloze = (n: number) => {
    Haptics.selectionAsync();
    const marker = `{{c${n}::TYPE TEXT}}`;
    setClozeText((prev) => (prev ? prev + ' ' + marker : marker));
    setTimeout(() => clozeInputRef.current?.focus(), 0);
  };

  const fieldLabel = (label: string) => (
    <Text style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 1.2, color: theme.textMuted, fontWeight: '600', marginBottom: 6 }}>
      {label}
    </Text>
  );

  const inputStyle = {
    backgroundColor: theme.bg,
    borderWidth: 1.5,
    borderColor: theme.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: theme.text,
  } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.surfaceElevated }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <Pressable onPress={() => router.back()}>
            <Text style={{ fontSize: 14, color: theme.textMuted, fontWeight: '500' }}>Cancel</Text>
          </Pressable>
          <Text style={{ fontSize: 16, fontWeight: '500', color: theme.text }}>Add card</Text>
          <Pressable
            onPress={onSave}
            disabled={!valid || saving}
            style={{
              backgroundColor: valid ? theme.accent : theme.accentSoft,
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 999,
              opacity: valid ? 1 : 0.5,
            }}
          >
            <Text style={{ color: theme.bg, fontWeight: '600', fontSize: 14 }}>Save</Text>
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
          <View style={{ marginBottom: 14 }}>
            <SegmentedControl
              value={type}
              options={[
                { value: 'basic', label: 'Basic' },
                { value: 'cloze', label: 'Cloze' },
                { value: 'mcq', label: 'MCQ' },
              ]}
              onChange={(v) => {
                setType(v);
                setLastCardType(v);
              }}
            />
          </View>

          <DeckPicker selectedId={deckId} onSelect={(d) => setDeckId(d.id)} />

          {type === 'basic' && (
            <>
              {fieldLabel('Front')}
              <TextInput autoFocus value={front} onChangeText={setFront} multiline placeholder="Question or prompt" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 60, marginBottom: 12 }]} />
              {fieldLabel('Back')}
              <TextInput value={back} onChangeText={setBack} multiline placeholder="Answer" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 60, marginBottom: 12 }]} />
            </>
          )}

          {type === 'cloze' && (
            <>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                {[1, 2, 3].map((n) => (
                  <Pressable
                    key={n}
                    onPress={() => insertCloze(n)}
                    style={{ backgroundColor: theme.accentSoft, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 }}
                  >
                    <Text style={{ fontSize: 12, color: theme.accent, fontWeight: '600' }}>+ Cloze {n}</Text>
                  </Pressable>
                ))}
              </View>
              {fieldLabel('Cloze text')}
              <TextInput
                ref={clozeInputRef}
                autoFocus
                value={clozeText}
                onChangeText={setClozeText}
                multiline
                placeholder="The {{c1::rate-limiting}} enzyme of glycolysis is {{c2::PFK-1}}."
                placeholderTextColor={theme.textTertiary}
                style={[inputStyle, { minHeight: 80, marginBottom: 12 }]}
              />
              {fieldLabel('Extra (optional)')}
              <TextInput value={clozeExtra} onChangeText={setClozeExtra} multiline placeholder="Shown after reveal" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 50, marginBottom: 12 }]} />
            </>
          )}

          {type === 'mcq' && (
            <>
              {fieldLabel('Stem')}
              <TextInput autoFocus value={stem} onChangeText={setStem} multiline placeholder="Clinical vignette" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 80, marginBottom: 12 }]} />
              {fieldLabel('Options · tap circle to mark correct')}
              {options.map((opt, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: theme.accentSoft,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '600', color: theme.accent }}>{String.fromCharCode(65 + i)}</Text>
                  </View>
                  <TextInput
                    value={opt}
                    onChangeText={(t) => setOptions((prev) => prev.map((o, idx) => (idx === i ? t : o)))}
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                    placeholderTextColor={theme.textTertiary}
                    style={[inputStyle, { flex: 1, paddingVertical: 7 }]}
                  />
                  <Pressable
                    onPress={() => {
                      Haptics.selectionAsync();
                      setCorrectIndex(i);
                    }}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      borderWidth: 2,
                      borderColor: correctIndex === i ? theme.accent : theme.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    accessibilityLabel={`Mark option ${String.fromCharCode(65 + i)} correct`}
                  >
                    {correctIndex === i && <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: theme.accent }} />}
                  </Pressable>
                </View>
              ))}

              {!showHint ? (
                <Pressable onPress={() => setShowHint(true)} style={{ paddingVertical: 6 }}>
                  <Text style={{ color: theme.accent, fontSize: 12.5, fontWeight: '500' }}>+ Hint</Text>
                </Pressable>
              ) : (
                <>
                  {fieldLabel('Hint')}
                  <TextInput value={hint} onChangeText={setHint} placeholder="Shown before answer reveal" placeholderTextColor={theme.textTertiary} style={[inputStyle, { marginBottom: 12 }]} />
                </>
              )}

              {!showExplanation ? (
                <Pressable onPress={() => setShowExplanation(true)} style={{ paddingVertical: 6 }}>
                  <Text style={{ color: theme.accent, fontSize: 12.5, fontWeight: '500' }}>+ Explanation</Text>
                </Pressable>
              ) : (
                <>
                  {fieldLabel('Explanation')}
                  <TextInput value={explanation} onChangeText={setExplanation} multiline placeholder="Shown after answering" placeholderTextColor={theme.textTertiary} style={[inputStyle, { minHeight: 60, marginBottom: 12 }]} />
                </>
              )}
            </>
          )}

          <View style={{ marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Switch value={addAnother} onValueChange={setAddAnother} trackColor={{ true: theme.accent, false: theme.border }} thumbColor={theme.bg} />
            <Text style={{ fontSize: 13, color: theme.text }}>Add another after save</Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 6: Smoke test all three card types**

Run: `npx expo start`. From home, tap `+`. The modal slides up. For each card type:
- **Basic:** type Front + Back, Save. With "Add another" on, form clears, type stays Basic. Toggle off, Save again, modal closes.
- **Cloze:** tap "+ Cloze 1", type into the inserted marker placeholder ("TYPE TEXT" → "rate-limiting"), Save.
- **MCQ:** type stem, fill at least two options, tap a radio to pick correct, optionally expand Hint / Explanation, Save.

Verify cards land in the deck (go to deck detail, see the count rise).

Stop the server.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: fast Add Card form with segmented control, deck picker, add-another toggle

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 8: Minimal markdown renderer

Cards are stored as markdown so author-controlled bolding flows through. For v1 we need: `**bold**`, `*italic*`, and line breaks. (Full HTML for `.apkg` imports comes in Plan B.)

**Files:**
- Create: `lib/markdown.tsx`
- Create: `__tests__/lib/markdown.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `__tests__/lib/markdown.test.tsx`:

```tsx
import { tokenizeInline } from '@/lib/markdown';

describe('markdown tokenizer', () => {
  test('plain text', () => {
    expect(tokenizeInline('hello')).toEqual([{ kind: 'text', text: 'hello' }]);
  });

  test('bold', () => {
    expect(tokenizeInline('a **b** c')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'bold', text: 'b' },
      { kind: 'text', text: ' c' },
    ]);
  });

  test('italic', () => {
    expect(tokenizeInline('a *b* c')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'italic', text: 'b' },
      { kind: 'text', text: ' c' },
    ]);
  });

  test('mixed', () => {
    expect(tokenizeInline('**bold** and *italic*')).toEqual([
      { kind: 'bold', text: 'bold' },
      { kind: 'text', text: ' and ' },
      { kind: 'italic', text: 'italic' },
    ]);
  });

  test('empty', () => {
    expect(tokenizeInline('')).toEqual([]);
  });
});
```

Run: `npx jest __tests__/lib/markdown.test.tsx -v`
Expected: FAIL — module not found.

- [ ] **Step 2: Implement tokenizer + renderer**

Create `lib/markdown.tsx`:

```tsx
import { Text, View, type TextStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export type InlineToken =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  | { kind: 'italic'; text: string };

export function tokenizeInline(input: string): InlineToken[] {
  if (!input) return [];
  const tokens: InlineToken[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(input)) !== null) {
    if (match.index > last) tokens.push({ kind: 'text', text: input.slice(last, match.index) });
    if (match[2]) tokens.push({ kind: 'bold', text: match[2] });
    else if (match[3]) tokens.push({ kind: 'italic', text: match[3] });
    last = match.index + match[0].length;
  }
  if (last < input.length) tokens.push({ kind: 'text', text: input.slice(last) });
  return tokens;
}

interface MarkdownProps {
  source: string;
  style?: TextStyle;
  boldStyle?: TextStyle;
  italicStyle?: TextStyle;
}

export function Markdown({ source, style, boldStyle, italicStyle }: MarkdownProps) {
  const { theme } = useTheme();
  const lines = source.split('\n');
  return (
    <View>
      {lines.map((line, lineIdx) => (
        <Text key={lineIdx} style={[{ color: theme.text, fontSize: 15, lineHeight: 24 }, style]}>
          {tokenizeInline(line).map((t, i) => {
            if (t.kind === 'bold') return <Text key={i} style={[{ fontWeight: '600' }, boldStyle]}>{t.text}</Text>;
            if (t.kind === 'italic') return <Text key={i} style={[{ fontStyle: 'italic' }, italicStyle]}>{t.text}</Text>;
            return <Text key={i}>{t.text}</Text>;
          })}
        </Text>
      ))}
    </View>
  );
}
```

- [ ] **Step 3: Run tests**

Run: `npx jest __tests__/lib/markdown.test.tsx -v`
Expected: PASS, 5 tests.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: minimal markdown tokenizer + Markdown component (bold/italic)

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 9: FSRS wrapper

Wrap `ts-fsrs` so the rest of the app deals only with our `Card` shape, not the library's internal state.

**Files:**
- Create: `lib/fsrs.ts`
- Create: `__tests__/lib/fsrs.test.ts`

- [ ] **Step 1: Write the failing test**

Create `__tests__/lib/fsrs.test.ts`:

```ts
import { previewSchedule, applyRating, Rating } from '@/lib/fsrs';
import type { Card } from '@/db/schema';

const baseCard: Card = {
  id: 'c1',
  deckId: 'd1',
  type: 'basic',
  front: 'Q',
  back: 'A',
  clozeText: null, clozeIndex: null, clozeExtra: null,
  stem: null, options: null, correctIndex: null, hint: null, explanation: null,
  markedForReview: false,
  topic: null, tags: null, source: null, ankiNoteId: null,
  due: 0,
  stability: 0,
  difficulty: 0,
  elapsedDays: 0,
  scheduledDays: 0,
  reps: 0,
  lapses: 0,
  state: 0,
  lastReview: null,
  createdAt: 0,
  updatedAt: 0,
};

describe('fsrs', () => {
  test('previewSchedule returns 4 ratings', () => {
    const previews = previewSchedule(baseCard, new Date('2026-05-07T10:00:00Z'));
    expect(Object.keys(previews).sort()).toEqual(['easy', 'good', 'hard', 'again']);
    expect(typeof previews.again.scheduledDays).toBe('number');
  });

  test('applyRating Good moves card forward', () => {
    const result = applyRating(baseCard, Rating.Good, new Date('2026-05-07T10:00:00Z'));
    expect(result.card.reps).toBe(1);
    expect(result.card.state).toBeGreaterThanOrEqual(1);
    expect(result.card.due).toBeGreaterThan(baseCard.due);
    expect(result.review.rating).toBe(Rating.Good);
  });

  test('applyRating Again increments lapses for a review-state card', () => {
    const reviewCard = { ...baseCard, state: 2, reps: 5, stability: 3, difficulty: 5 };
    const result = applyRating(reviewCard, Rating.Again, new Date('2026-05-07T10:00:00Z'));
    expect(result.card.lapses).toBeGreaterThan(reviewCard.lapses);
  });
});
```

- [ ] **Step 2: Run the failing test**

Run: `npx jest __tests__/lib/fsrs.test.ts -v`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement the wrapper**

Create `lib/fsrs.ts`:

```ts
import { fsrs as fsrsCreate, generatorParameters, Rating as FsrsRating, State as FsrsState, type Card as FsrsCard } from 'ts-fsrs';
import type { Card } from '@/db/schema';

export const Rating = {
  Again: FsrsRating.Again,
  Hard: FsrsRating.Hard,
  Good: FsrsRating.Good,
  Easy: FsrsRating.Easy,
} as const;

export type RatingValue = (typeof Rating)[keyof typeof Rating];

const scheduler = fsrsCreate(generatorParameters({ enable_fuzz: true }));

function toFsrsCard(card: Card): FsrsCard {
  return {
    due: new Date(card.due),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsedDays,
    scheduled_days: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state as FsrsState,
    last_review: card.lastReview ? new Date(card.lastReview) : undefined,
  };
}

export interface SchedulePreview {
  scheduledDays: number;
  due: Date;
}

export function previewSchedule(card: Card, now = new Date()): Record<'again' | 'hard' | 'good' | 'easy', SchedulePreview> {
  const next = scheduler.repeat(toFsrsCard(card), now);
  const make = (k: FsrsRating): SchedulePreview => ({
    scheduledDays: next[k].card.scheduled_days,
    due: next[k].card.due,
  });
  return {
    again: make(FsrsRating.Again),
    hard: make(FsrsRating.Hard),
    good: make(FsrsRating.Good),
    easy: make(FsrsRating.Easy),
  };
}

export interface ApplyResult {
  card: Pick<Card, 'due' | 'stability' | 'difficulty' | 'elapsedDays' | 'scheduledDays' | 'reps' | 'lapses' | 'state' | 'lastReview'>;
  review: { rating: RatingValue; reviewedAt: number };
}

export function applyRating(card: Card, rating: RatingValue, now = new Date()): ApplyResult {
  const next = scheduler.repeat(toFsrsCard(card), now);
  const updated = next[rating as FsrsRating].card;
  return {
    card: {
      due: updated.due.getTime(),
      stability: updated.stability,
      difficulty: updated.difficulty,
      elapsedDays: updated.elapsed_days,
      scheduledDays: updated.scheduled_days,
      reps: updated.reps,
      lapses: updated.lapses,
      state: updated.state,
      lastReview: now.getTime(),
    },
    review: { rating, reviewedAt: now.getTime() },
  };
}

export function formatInterval(scheduledDays: number): string {
  if (scheduledDays < 1 / 1440) return '<1m';
  if (scheduledDays < 1 / 24) return `${Math.max(1, Math.round(scheduledDays * 1440))}m`;
  if (scheduledDays < 1) return `${Math.max(1, Math.round(scheduledDays * 24))}h`;
  if (scheduledDays < 30) return `${Math.round(scheduledDays)}d`;
  if (scheduledDays < 365) return `${Math.round(scheduledDays / 30)}mo`;
  return `${Math.round(scheduledDays / 365)}y`;
}
```

- [ ] **Step 4: Run tests**

Run: `npx jest __tests__/lib/fsrs.test.ts -v`
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: ts-fsrs wrapper with previewSchedule, applyRating, formatInterval

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 10: Study session scaffolding + Basic card

**Files:**
- Create: `components/study/StudyHeader.tsx`
- Create: `components/study/RatingButtons.tsx`
- Create: `components/study/ExplanationPanel.tsx`
- Create: `components/cards/BasicCard.tsx`
- Create: `hooks/useStudySession.ts`
- Create: `app/study/[deckId].tsx`
- Modify: `app/_layout.tsx` (register study route)

- [ ] **Step 1: Register study route**

Modify `app/_layout.tsx` — add to the Stack:

```tsx
<Stack.Screen name="study/[deckId]" />
```

- [ ] **Step 2: Study session hook**

Create `hooks/useStudySession.ts`:

```ts
import { useEffect, useState, useCallback } from 'react';
import { getDueCardsForDeck, getAllDueCards, updateCardSchedule, appendReview } from '@/db/queries';
import { applyRating, type RatingValue } from '@/lib/fsrs';
import type { Card } from '@/db/schema';

export interface StudySessionState {
  loading: boolean;
  queue: Card[];
  current: Card | null;
  index: number;
  total: number;
  done: boolean;
}

export function useStudySession(deckId: string) {
  const [queue, setQueue] = useState<Card[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const cards = deckId === 'all' ? await getAllDueCards() : await getDueCardsForDeck(deckId);
    setQueue(cards);
    setIndex(0);
    setLoading(false);
  }, [deckId]);

  useEffect(() => {
    load();
  }, [load]);

  const current = queue[index] ?? null;
  const done = !loading && index >= queue.length;

  const rate = useCallback(
    async (rating: RatingValue, extras?: { selectedIndex?: number; wasMarked?: boolean }) => {
      if (!current) return;
      const result = applyRating(current, rating);
      await updateCardSchedule(current.id, result.card);
      await appendReview({
        cardId: current.id,
        rating: result.review.rating,
        reviewedAt: result.review.reviewedAt,
        selectedIndex: extras?.selectedIndex ?? null,
        wasMarked: extras?.wasMarked ?? false,
      });
      setIndex((i) => i + 1);
    },
    [current],
  );

  return { loading, queue, current, index, total: queue.length, done, rate };
}
```

- [ ] **Step 3: Study header (progress · timer placeholder · flag)**

Create `components/study/StudyHeader.tsx`:

```tsx
import { View, Text, Pressable } from 'react-native';
import { Flag } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import * as Haptics from 'expo-haptics';

interface Props {
  index: number;
  total: number;
  marked: boolean;
  onToggleMark: () => void;
}

export function StudyHeader({ index, total, marked, onToggleMark }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 4, marginBottom: 18 }}>
      <Text style={{ fontSize: 12, color: theme.textMuted, fontWeight: '500', letterSpacing: 0.3 }}>
        {Math.min(index + 1, total)} / {total}
      </Text>

      <View />

      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          onToggleMark();
        }}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: marked ? theme.accent : 'rgba(184,155,111,0.12)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        accessibilityLabel="Mark for review"
      >
        <Flag size={16} color={marked ? theme.bg : theme.textTertiary} fill={marked ? theme.bg : 'none'} strokeWidth={1.6} />
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 4: Rating buttons (Soft & Quiet pattern)**

Create `components/study/RatingButtons.tsx`:

```tsx
import { View, Pressable, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Rating, formatInterval, type RatingValue } from '@/lib/fsrs';
import { previewSchedule } from '@/lib/fsrs';
import type { Card } from '@/db/schema';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  card: Card;
  onRate: (rating: RatingValue) => void;
}

const styles: Record<string, { bg: string; fg: string }> = {
  again: { bg: '#F2D9CF', fg: '#8C4536' },
  hard: { bg: '#F2E0BE', fg: '#876530' },
  good: { bg: '#D9E4D8', fg: '#466349' },
  easy: { bg: '#7A9A7E', fg: '#FAF7F0' },
};

export function RatingButtons({ card, onRate }: Props) {
  const { theme } = useTheme();
  const previews = previewSchedule(card);

  const haptic = (rating: RatingValue) => {
    if (rating === Rating.Again) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else if (rating === Rating.Hard) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    else if (rating === Rating.Good) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const Btn = ({ label, rating, key, intervalDays }: { label: string; rating: RatingValue; key: keyof typeof styles; intervalDays: number }) => (
    <Pressable
      onPress={() => {
        haptic(rating);
        onRate(rating);
      }}
      style={{
        flex: 1,
        backgroundColor: styles[key]!.bg,
        borderRadius: 14,
        paddingVertical: 11,
        paddingHorizontal: 4,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: styles[key]!.fg, fontSize: 13.5, fontWeight: '600', letterSpacing: 0.2 }}>{label}</Text>
      <Text style={{ color: styles[key]!.fg, fontSize: 11, marginTop: 3, opacity: 0.78 }}>{formatInterval(intervalDays)}</Text>
    </Pressable>
  );

  return (
    <View style={{ flexDirection: 'row', gap: 8, paddingTop: 14, borderTopWidth: 1, borderTopColor: theme.border }}>
      <Btn label="Again" rating={Rating.Again} key="again" intervalDays={previews.again.scheduledDays} />
      <Btn label="Hard" rating={Rating.Hard} key="hard" intervalDays={previews.hard.scheduledDays} />
      <Btn label="Good" rating={Rating.Good} key="good" intervalDays={previews.good.scheduledDays} />
      <Btn label="Easy" rating={Rating.Easy} key="easy" intervalDays={previews.easy.scheduledDays} />
    </View>
  );
}
```

- [ ] **Step 5: Explanation panel (warm cream + italic label)**

Create `components/study/ExplanationPanel.tsx`:

```tsx
import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';

interface Props {
  label?: string;
  children?: React.ReactNode;
  source?: string;
}

export function ExplanationPanel({ label = 'Explanation', children, source }: Props) {
  const { theme } = useTheme();
  return (
    <View style={{ backgroundColor: theme.warmAccent, borderRadius: 14, padding: 14, marginBottom: 16 }}>
      <Text
        style={{
          fontStyle: 'italic',
          fontSize: 12.5,
          color: '#8A6F38',
          marginBottom: 6,
          letterSpacing: 0.2,
        }}
      >
        — {label}
      </Text>
      {source ? (
        <Markdown
          source={source}
          style={{ fontSize: 13.5, lineHeight: 22, color: '#3A2D14' }}
          boldStyle={{ color: '#1F1610', fontWeight: '600' }}
        />
      ) : (
        children
      )}
    </View>
  );
}
```

- [ ] **Step 6: BasicCard component (flip animation)**

Create `components/cards/BasicCard.tsx`:

```tsx
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';
import type { Card } from '@/db/schema';

interface Props {
  card: Card;
  revealed: boolean;
  onReveal: () => void;
}

export function BasicCard({ card, revealed, onReveal }: Props) {
  const { theme } = useTheme();
  const flip = useSharedValue(revealed ? 1 : 0);
  if (revealed && flip.value !== 1) flip.value = withSpring(1, { damping: 14, stiffness: 90 });
  if (!revealed && flip.value !== 0) flip.value = withSpring(0, { damping: 14, stiffness: 90 });

  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [1, 0, 0]),
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(flip.value, [0, 0.5, 1], [0, 0, 1]),
  }));

  return (
    <Pressable onPress={onReveal} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
      <View style={{ minHeight: 240, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ position: 'absolute', alignItems: 'center', maxWidth: 320 }, frontStyle]}>
          <Markdown source={card.front ?? ''} style={{ fontSize: 22, lineHeight: 32, color: theme.text, textAlign: 'center' }} />
        </Animated.View>
        <Animated.View style={[{ alignItems: 'center', maxWidth: 320 }, backStyle]}>
          <Markdown source={card.back ?? ''} style={{ fontSize: 22, lineHeight: 32, color: theme.text, textAlign: 'center' }} />
        </Animated.View>
      </View>
      {!revealed && (
        <Text style={{ color: theme.textMuted, fontStyle: 'italic', fontSize: 12, marginTop: 18 }}>↑ Tap to reveal</Text>
      )}
    </Pressable>
  );
}
```

- [ ] **Step 7: Study screen orchestrator (basic card path only — cloze and MCQ added in tasks 11 + 12)**

Create `app/study/[deckId].tsx`:

```tsx
import { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useStudySession } from '@/hooks/useStudySession';
import { StudyHeader } from '@/components/study/StudyHeader';
import { RatingButtons } from '@/components/study/RatingButtons';
import { BasicCard } from '@/components/cards/BasicCard';

export default function Study() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const session = useStudySession(deckId ?? 'all');
  const [revealed, setRevealed] = useState(false);
  const [marked, setMarked] = useState(false);

  // Reset per-card UI state when card changes
  useEffect(() => {
    setRevealed(false);
    setMarked(false);
  }, [session.current?.id]);

  if (session.loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (session.done || !session.current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 22, color: theme.text, textAlign: 'center', marginBottom: 8 }}>Inbox zero, scholar.</Text>
          <Text style={{ fontSize: 13, color: theme.textMuted, textAlign: 'center', marginBottom: 24 }}>
            Reviewed {session.total} {session.total === 1 ? 'card' : 'cards'}.
          </Text>
          <Text onPress={() => router.back()} style={{ color: theme.accent, fontSize: 14, fontWeight: '600' }}>
            Done
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const card = session.current;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <StudyHeader index={session.index} total={session.total} marked={marked} onToggleMark={() => setMarked((m) => !m)} />

        <View style={{ flex: 1 }}>
          {card.type === 'basic' && <BasicCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
          {card.type !== 'basic' && (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: theme.textMuted }}>{card.type} renderer comes in the next task</Text>
            </View>
          )}
        </View>

        {revealed && <RatingButtons card={card} onRate={(r) => session.rate(r, { wasMarked: marked })} />}
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 8: Smoke test the basic card flow**

Run: `npx expo start`. Add a basic card via the `+` button (type Front + Back). Navigate to the deck and tap Study (or tap Start on home if it's the only deck). Verify:
- Front shows
- Tap to reveal — back appears with a soft transition
- Rating buttons appear at the bottom with intervals (e.g., "Good · 4d")
- Tap Good — next card or "Inbox zero, scholar."

Stop the server.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: study session, StudyHeader, RatingButtons, ExplanationPanel, BasicCard

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 11: Cloze card view

**Files:**
- Create: `lib/cloze.ts`
- Create: `__tests__/lib/cloze.test.ts`
- Create: `components/cards/ClozeCard.tsx`
- Modify: `app/study/[deckId].tsx`

- [ ] **Step 1: Cloze parser test**

Create `__tests__/lib/cloze.test.ts`:

```ts
import { parseCloze } from '@/lib/cloze';

describe('cloze parser', () => {
  test('extracts segments with hidden index', () => {
    const segs = parseCloze('A {{c1::glucose}} into {{c2::pyruvate::3-carbon}}.', 2);
    expect(segs).toEqual([
      { kind: 'text', text: 'A ' },
      { kind: 'reveal', text: 'glucose', n: 1 },
      { kind: 'text', text: ' into ' },
      { kind: 'hidden', text: 'pyruvate', hint: '3-carbon', n: 2 },
      { kind: 'text', text: '.' },
    ]);
  });

  test('returns clozes for null hint correctly', () => {
    const segs = parseCloze('{{c1::A}}', 1);
    expect(segs[0]).toMatchObject({ kind: 'hidden', text: 'A', hint: undefined, n: 1 });
  });
});
```

- [ ] **Step 2: Implement parser**

Create `lib/cloze.ts`:

```ts
export type ClozeSegment =
  | { kind: 'text'; text: string }
  | { kind: 'hidden'; text: string; hint: string | undefined; n: number }
  | { kind: 'reveal'; text: string; n: number };

const RE = /\{\{c(\d+)::([^}]+?)(?:::([^}]+?))?\}\}/g;

export function parseCloze(input: string, hideIndex: number): ClozeSegment[] {
  if (!input) return [];
  const out: ClozeSegment[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  RE.lastIndex = 0;
  while ((m = RE.exec(input)) !== null) {
    if (m.index > last) out.push({ kind: 'text', text: input.slice(last, m.index) });
    const n = Number(m[1]);
    const inner = m[2]!;
    const hint = m[3];
    if (n === hideIndex) out.push({ kind: 'hidden', text: inner, hint, n });
    else out.push({ kind: 'reveal', text: inner, n });
    last = m.index + m[0].length;
  }
  if (last < input.length) out.push({ kind: 'text', text: input.slice(last) });
  return out;
}
```

Run: `npx jest __tests__/lib/cloze.test.ts -v`
Expected: PASS, 2 tests.

- [ ] **Step 3: Cloze card component**

Create `components/cards/ClozeCard.tsx`:

```tsx
import { View, Text, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { parseCloze } from '@/lib/cloze';
import { ExplanationPanel } from '@/components/study/ExplanationPanel';
import type { Card } from '@/db/schema';

interface Props {
  card: Card;
  revealed: boolean;
  onReveal: () => void;
}

export function ClozeCard({ card, revealed, onReveal }: Props) {
  const { theme } = useTheme();
  const segments = parseCloze(card.clozeText ?? '', card.clozeIndex ?? 1);
  const highlight = useSharedValue(0);

  useEffect(() => {
    if (revealed) {
      highlight.value = 1;
      highlight.value = withTiming(0, { duration: 600 });
    }
  }, [revealed, highlight]);

  const highlightStyle = useAnimatedStyle(() => ({ opacity: highlight.value }));

  return (
    <Pressable onPress={onReveal} style={{ flex: 1 }}>
      <View style={{ paddingVertical: 16 }}>
        <Text style={{ fontSize: 17, lineHeight: 29, color: theme.text }}>
          {segments.map((seg, i) => {
            if (seg.kind === 'text') return <Text key={i}>{seg.text}</Text>;
            if (seg.kind === 'reveal')
              return (
                <Text key={i} style={{ fontWeight: '500' }}>
                  {seg.text}
                </Text>
              );
            // hidden
            if (revealed) {
              return (
                <Text
                  key={i}
                  style={{
                    backgroundColor: theme.successSoft,
                    color: theme.text,
                    fontWeight: '600',
                    paddingHorizontal: 6,
                  }}
                >
                  {seg.text}
                </Text>
              );
            }
            return (
              <Text
                key={i}
                style={{
                  backgroundColor: theme.successSoft,
                  color: theme.accent,
                  fontWeight: '600',
                  letterSpacing: 1.5,
                  paddingHorizontal: 10,
                }}
              >
                {seg.hint ? seg.hint : ' · · · '}
              </Text>
            );
          })}
        </Text>
      </View>

      {revealed && card.clozeExtra && <ExplanationPanel label="Extra" source={card.clozeExtra} />}

      {!revealed && (
        <Text style={{ color: theme.textMuted, fontStyle: 'italic', fontSize: 12, textAlign: 'center', marginTop: 24 }}>↑ Tap to reveal</Text>
      )}
    </Pressable>
  );
}
```

- [ ] **Step 4: Wire ClozeCard into study screen**

Modify `app/study/[deckId].tsx` — replace the `card.type !== 'basic'` placeholder block:

```tsx
import { ClozeCard } from '@/components/cards/ClozeCard';
// ...
{card.type === 'basic' && <BasicCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
{card.type === 'cloze' && <ClozeCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
{card.type === 'mcq' && (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ color: theme.textMuted }}>MCQ renderer comes in the next task</Text>
  </View>
)}
```

- [ ] **Step 5: Smoke test cloze flow**

Run: `npx expo start`. Add a cloze card with `Glycolysis converts {{c1::glucose}} into {{c2::pyruvate}}.` (the form will set `clozeIndex: 1`, so `c1` is hidden, `c2` is revealed). Study the card, verify:
- "glucose" is the hidden pill (sage with three dots)
- "pyruvate" shows in plain text
- Tap to reveal — "glucose" appears with a soft sage highlight
- Rating buttons appear

Stop the server.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: cloze card with parser, hidden-text reveal, Extra panel

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 12: MCQ NBME-style card

**Files:**
- Create: `components/cards/McqCard.tsx`
- Modify: `app/study/[deckId].tsx`

- [ ] **Step 1: Build the McqCard component**

Create `components/cards/McqCard.tsx`:

```tsx
import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Markdown } from '@/lib/markdown';
import { ExplanationPanel } from '@/components/study/ExplanationPanel';
import type { Card } from '@/db/schema';
import * as Haptics from 'expo-haptics';

interface Props {
  card: Card;
  onAnswered: (selectedIndex: number) => void;
}

export function McqCard({ card, onAnswered }: Props) {
  const { theme } = useTheme();
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  const correctIndex = card.correctIndex ?? -1;
  const options = card.options ?? [];

  // Split stem into body + question line. Convention: the last sentence ending in "?" is the question.
  const splitStem = (stem: string): { body: string; question: string } => {
    const trimmed = stem.trim();
    const lastQuestionIdx = trimmed.lastIndexOf('?');
    if (lastQuestionIdx === -1) return { body: '', question: trimmed };
    let qStart = lastQuestionIdx;
    while (qStart > 0 && !'.!?\n'.includes(trimmed[qStart - 1]!)) qStart--;
    return {
      body: trimmed.slice(0, qStart).trim(),
      question: trimmed.slice(qStart).trim(),
    };
  };

  const { body, question } = splitStem(card.stem ?? '');

  const onPickOption = (i: number) => {
    if (selected !== null) return;
    Haptics.selectionAsync();
    setSelected(i);
    onAnswered(i);
  };

  const optionStateStyle = (i: number) => {
    if (selected === null) {
      return {
        bg: theme.surface,
        border: theme.border,
        letterBg: theme.successSoft,
        letterFg: theme.accent,
        opacity: 1,
        tag: null as null | { bg: string; fg: string; label: string },
      };
    }
    if (i === correctIndex) {
      return {
        bg: theme.successSoft,
        border: theme.accent,
        letterBg: theme.accent,
        letterFg: theme.bg,
        opacity: 1,
        tag: { bg: 'rgba(122,154,126,0.20)', fg: '#466349', label: 'Correct' },
      };
    }
    if (i === selected) {
      return {
        bg: theme.errorSoft,
        border: theme.error,
        letterBg: theme.error,
        letterFg: theme.bg,
        opacity: 1,
        tag: { bg: 'rgba(201,114,102,0.15)', fg: '#B0594E', label: 'Your pick' },
      };
    }
    return {
      bg: theme.surface,
      border: theme.border,
      letterBg: theme.successSoft,
      letterFg: theme.accent,
      opacity: 0.5,
      tag: null,
    };
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
      {body.length > 0 && (
        <Markdown
          source={body}
          style={{ fontSize: 14, lineHeight: 22, color: '#2A1F15' }}
          boldStyle={{ color: '#1F1610', fontWeight: '600' }}
        />
      )}
      <Text style={{ fontWeight: '600', marginTop: 12, color: '#1F1610', fontSize: 14.5, lineHeight: 21, marginBottom: 14 }}>
        {question}
      </Text>

      {card.hint && (
        <View style={{ marginBottom: 14 }}>
          {!showHint ? (
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setShowHint(true);
              }}
              style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: theme.border, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 }}
            >
              <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '500' }}>💡 Show hint</Text>
            </Pressable>
          ) : (
            <View style={{ backgroundColor: theme.accentSoft, borderRadius: 10, padding: 10 }}>
              <Text style={{ color: theme.text, fontSize: 13, fontStyle: 'italic' }}>{card.hint}</Text>
            </View>
          )}
        </View>
      )}

      <View style={{ gap: 8, marginBottom: 18 }}>
        {options.map((opt, i) => {
          const s = optionStateStyle(i);
          return (
            <Pressable
              key={i}
              onPress={() => onPickOption(i)}
              disabled={selected !== null}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 13,
                borderRadius: 14,
                backgroundColor: s.bg,
                borderWidth: 1.5,
                borderColor: s.border,
                opacity: s.opacity,
              }}
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: s.letterBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: s.letterFg, fontWeight: '600', fontSize: 13 }}>{String.fromCharCode(65 + i)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Markdown source={opt} style={{ fontSize: 14, color: theme.text, lineHeight: 20 }} />
              </View>
              {s.tag && (
                <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: s.tag.bg }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', letterSpacing: 0.3, color: s.tag.fg, textTransform: 'uppercase' }}>{s.tag.label}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>

      {selected !== null && card.explanation && <ExplanationPanel source={card.explanation} />}
    </ScrollView>
  );
}
```

- [ ] **Step 2: Wire McqCard into the study screen**

Modify `app/study/[deckId].tsx`:

```tsx
import { McqCard } from '@/components/cards/McqCard';
// ...

const [mcqAnswered, setMcqAnswered] = useState(false);
const [mcqSelectedIndex, setMcqSelectedIndex] = useState<number | null>(null);

// In the per-card useEffect that resets state on card change, also reset MCQ:
useEffect(() => {
  setRevealed(false);
  setMarked(false);
  setMcqAnswered(false);
  setMcqSelectedIndex(null);
}, [session.current?.id]);

// Replace the renderer block:
{card.type === 'basic' && <BasicCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
{card.type === 'cloze' && <ClozeCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
{card.type === 'mcq' && (
  <McqCard
    card={card}
    onAnswered={(i) => {
      setMcqAnswered(true);
      setMcqSelectedIndex(i);
    }}
  />
)}

// Replace the rating-buttons render:
{((card.type === 'basic' && revealed) ||
  (card.type === 'cloze' && revealed) ||
  (card.type === 'mcq' && mcqAnswered)) && (
  <RatingButtons
    card={card}
    onRate={(r) =>
      session.rate(r, {
        wasMarked: marked,
        selectedIndex: card.type === 'mcq' ? mcqSelectedIndex ?? undefined : undefined,
      })
    }
  />
)}
```

(The full updated file is provided as a complete copy below to avoid ambiguity.)

Replace `app/study/[deckId].tsx` entirely with:

```tsx
import { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useStudySession } from '@/hooks/useStudySession';
import { StudyHeader } from '@/components/study/StudyHeader';
import { RatingButtons } from '@/components/study/RatingButtons';
import { BasicCard } from '@/components/cards/BasicCard';
import { ClozeCard } from '@/components/cards/ClozeCard';
import { McqCard } from '@/components/cards/McqCard';

export default function Study() {
  const { deckId } = useLocalSearchParams<{ deckId: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const session = useStudySession(deckId ?? 'all');

  const [revealed, setRevealed] = useState(false);
  const [marked, setMarked] = useState(false);
  const [mcqAnswered, setMcqAnswered] = useState(false);
  const [mcqSelectedIndex, setMcqSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    setRevealed(false);
    setMarked(false);
    setMcqAnswered(false);
    setMcqSelectedIndex(null);
  }, [session.current?.id]);

  if (session.loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.textMuted }}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (session.done || !session.current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 22, color: theme.text, textAlign: 'center', marginBottom: 8 }}>Inbox zero, scholar.</Text>
          <Text style={{ fontSize: 13, color: theme.textMuted, textAlign: 'center', marginBottom: 24 }}>
            Reviewed {session.total} {session.total === 1 ? 'card' : 'cards'}.
          </Text>
          <Text onPress={() => router.back()} style={{ color: theme.accent, fontSize: 14, fontWeight: '600' }}>
            Done
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const card = session.current;
  const showRatings =
    (card.type === 'basic' && revealed) ||
    (card.type === 'cloze' && revealed) ||
    (card.type === 'mcq' && mcqAnswered);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <StudyHeader
          index={session.index}
          total={session.total}
          marked={marked}
          onToggleMark={() => setMarked((m) => !m)}
        />
        <View style={{ flex: 1 }}>
          {card.type === 'basic' && <BasicCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
          {card.type === 'cloze' && <ClozeCard card={card} revealed={revealed} onReveal={() => setRevealed(true)} />}
          {card.type === 'mcq' && (
            <McqCard
              card={card}
              onAnswered={(i) => {
                setMcqAnswered(true);
                setMcqSelectedIndex(i);
              }}
            />
          )}
        </View>
        {showRatings && (
          <RatingButtons
            card={card}
            onRate={(r) =>
              session.rate(r, {
                wasMarked: marked,
                selectedIndex: card.type === 'mcq' ? mcqSelectedIndex ?? undefined : undefined,
              })
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 3: Smoke test the MCQ flow**

Run: `npx expo start`. Add an MCQ card with stem like `A 28-y/o woman with **rust-colored sputum** and GPC in pairs and chains. Which is the most likely cause?`, options `H. influenzae`, `K. pneumoniae`, `M. pneumoniae`, `S. pneumoniae`, `S. aureus`, correct = D, optional explanation. Study the card. Verify:
- Stem renders, "rust-colored sputum" bolded, question line is bolder
- Tap an option → it fills with state color (correct sage / wrong coral)
- Other options dim to 50%
- Explanation panel expands beneath
- Rating buttons appear

Stop the server.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: MCQ NBME-style card with stem split, options state, hint, explanation

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 13: "Cards you keep missing" strip on deck detail

**Files:**
- Create: `components/deck/StuckStrip.tsx`
- Modify: `app/deck/[id].tsx`

- [ ] **Step 1: StuckStrip component**

Create `components/deck/StuckStrip.tsx`:

```tsx
import { View, Text, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import type { Card } from '@/db/schema';

interface Props {
  cards: Card[];
}

export function StuckStrip({ cards }: Props) {
  const { theme } = useTheme();
  if (cards.length === 0) return null;
  return (
    <View style={{ marginBottom: 18 }}>
      <Text
        style={{
          fontSize: 10,
          textTransform: 'uppercase',
          letterSpacing: 1.4,
          color: theme.textMuted,
          marginBottom: 8,
          fontWeight: '600',
        }}
      >
        Cards you keep missing
      </Text>
      {cards.map((c) => (
        <Pressable
          key={c.id}
          style={{
            backgroundColor: theme.surface,
            borderRadius: 10,
            padding: 11,
            marginBottom: 6,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
            <Text style={{ fontSize: 9.5, fontWeight: '700', letterSpacing: 0.5, color: theme.accent, textTransform: 'uppercase' }}>
              {c.type}
            </Text>
            <Text style={{ fontSize: 10.5, color: theme.textTertiary }}>
              {c.lapses} {c.lapses === 1 ? 'lapse' : 'lapses'}
            </Text>
          </View>
          <Text style={{ fontSize: 13, color: theme.text }} numberOfLines={2}>
            {c.type === 'basic' ? c.front : c.type === 'cloze' ? c.clozeText : c.stem}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
```

- [ ] **Step 2: Wire into deck detail**

Modify `app/deck/[id].tsx` — import and call `getStuckCards`, render `<StuckStrip cards={stuck} />` between the Study button and the "All cards" label:

```tsx
// Add to imports:
import { getStuckCards } from '@/db/queries';
import { StuckStrip } from '@/components/deck/StuckStrip';

// In the component, alongside the existing useState/useFocusEffect:
const [stuck, setStuck] = useState<Card[]>([]);

const refresh = useCallback(async () => {
  if (!id) return;
  const d = await getDeck(id);
  if (d) setDeck(d);
  setCards(await listCardsInDeck(id));
  setStuck(await getStuckCards(id));
}, [id]);

// Render between Study button and "All cards" label:
<StuckStrip cards={stuck} />
```

- [ ] **Step 3: Smoke test**

Run: `npx expo start`. To exercise the lapse threshold (3+), study a card and rate Again three times across separate study sessions (or temporarily lower the threshold inside `getStuckCards` to 1 for the test, then restore it). Verify the strip shows "Cards you keep missing" with the lapsing cards above the "All cards" list.

Stop the server.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: 'Cards you keep missing' strip on deck detail

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Task 14: Settings screen (theme picker + name + about)

**Files:**
- Create: `db/settingsStore.ts` (helpers for the `settings` table)
- Create: `app/settings/index.tsx`
- Modify: `components/ThemeProvider.tsx` (load persisted theme on mount, save on change)
- Modify: `app/_layout.tsx` (register settings route)

- [ ] **Step 1: Settings table helpers**

Create `db/settingsStore.ts`:

```ts
import { eq } from 'drizzle-orm';
import { db } from './client';
import { settings } from './schema';

export async function readSetting(key: string): Promise<string | undefined> {
  const rows = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return rows[0]?.value;
}

export async function writeSetting(key: string, value: string): Promise<void> {
  const existing = await readSetting(key);
  if (existing === undefined) {
    await db.insert(settings).values({ key, value });
  } else {
    await db.update(settings).set({ value }).where(eq(settings.key, key));
  }
}
```

- [ ] **Step 2: Persist theme via settings table**

Modify `components/ThemeProvider.tsx`:

```tsx
import { createContext, useState, useEffect, type ReactNode, useMemo } from 'react';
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

  const setThemeId = (id: ThemeId) => {
    setThemeIdState(id);
    void writeSetting('theme_id', id);
  };

  const value = useMemo(() => ({ theme: getTheme(themeId), themeId, setThemeId }), [themeId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
```

- [ ] **Step 3: Register settings route**

Modify `app/_layout.tsx` — add `<Stack.Screen name="settings/index" />` to the Stack.

- [ ] **Step 4: Settings screen**

Create `app/settings/index.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { themes, type ThemeId } from '@/lib/theme';
import { readSetting, writeSetting } from '@/db/settingsStore';
import * as Haptics from 'expo-haptics';

export default function Settings() {
  const { theme, themeId, setThemeId } = useTheme();
  const router = useRouter();
  const [name, setName] = useState('');

  useEffect(() => {
    readSetting('display_name').then((v) => v && setName(v));
  }, []);

  const persistName = (v: string) => {
    setName(v);
    void writeSetting('display_name', v);
  };

  const sectionLabel = (label: string) => (
    <Text
      style={{
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: 1.4,
        color: theme.textMuted,
        marginBottom: 8,
        marginTop: 18,
        fontWeight: '600',
      }}
    >
      {label}
    </Text>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 18, paddingBottom: 18 }}>
        <Pressable onPress={() => router.back()} style={{ marginBottom: 12, marginTop: 4 }} accessibilityLabel="Back">
          <ChevronLeft color={theme.text} size={28} />
        </Pressable>

        <Text style={{ fontSize: 28, color: theme.text, marginBottom: 4 }}>Settings</Text>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
          {sectionLabel('Theme')}
          <View style={{ gap: 8 }}>
            {(Object.keys(themes) as ThemeId[]).map((id) => {
              const t = themes[id];
              const active = themeId === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setThemeId(id);
                  }}
                  style={{
                    backgroundColor: theme.surface,
                    borderRadius: 12,
                    padding: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    borderWidth: 1.5,
                    borderColor: active ? theme.accent : theme.border,
                  }}
                >
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.bg, borderWidth: 1, borderColor: theme.border }} />
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.accent }} />
                  <Text style={{ flex: 1, fontSize: 14, color: theme.text, fontWeight: active ? '600' : '500' }}>{t.name}</Text>
                  {active && <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '600' }}>Selected</Text>}
                </Pressable>
              );
            })}
          </View>

          {sectionLabel('Your name (optional)')}
          <TextInput
            value={name}
            onChangeText={persistName}
            placeholder="Aleece"
            placeholderTextColor={theme.textTertiary}
            style={{
              backgroundColor: theme.surface,
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: 10,
              paddingVertical: 10,
              paddingHorizontal: 12,
              fontSize: 14,
              color: theme.text,
            }}
          />

          {sectionLabel('About')}
          <View style={{ backgroundColor: theme.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: theme.border }}>
            <Text style={{ color: theme.text, fontSize: 13, lineHeight: 20 }}>
              meadow · v0.1.0
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 6 }}>
              Built with love by Mishal.
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 5: Smoke test settings**

Run: `npx expo start`. Tap the gear icon on home. Verify:
- Theme picker shows Meadow + Midnight with the active one highlighted
- Tap Midnight — UI flips to dark
- Restart the app — theme persists
- Name field saves on edit (close and reopen settings, the value persists)

Stop the server.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: settings screen with theme picker, name, about; persist theme via settings table

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

## Self-review

**Spec coverage:**

| BUILD_SPEC requirement | Task |
|---|---|
| Project init (Expo + TS + deps) | Task 1 |
| Theme system (Meadow + Midnight) | Task 2 |
| DB schema with all v1 fields | Task 3 |
| Home screen (header + verse + decks + Garden Card) | Task 4 |
| Add deck flow (modal with name/emoji/color) | Task 5 |
| Deck detail screen | Task 6 |
| Fast Add Card (segmented control + deck picker + Add Another) | Task 7 |
| Markdown rendering for bold/italic | Task 8 |
| FSRS scheduling | Task 9 |
| Basic study (flip animation) | Task 10 |
| Cloze study (sage placeholder + reveal animation + Extra panel) | Task 11 |
| MCQ NBME-style (stem split, chip options, hint, state colors, explanation) | Task 12 |
| Shared post-answer pattern (Soft & Quiet ratings + warm-cream explanation) | Tasks 10–12 share `RatingButtons` and `ExplanationPanel` |
| Mark-for-review flag (per-card session state) | Task 10 (in `StudyHeader`); persisted via `wasMarked` in `appendReview` |
| "Cards you keep missing" strip | Task 13 |
| Settings (theme picker, name, about) | Task 14 |

**Out of scope (covered in later plans, called out in plan header):**
- `.meadow` file import + handler registration → Plan B
- `.apkg` import → Plan B
- Paste textarea + parser stack → Plan B
- Import preview screen + new-deck-default → Plan B
- Lavender plant growth stages, plant animation on streak → Plan C
- Verse rotation toggle, photo background, sound effects → Plan C
- End-of-session marked + missed review flow → Plan C
- NBME per-deck timer wiring (data model is already in `nbmeTimerSeconds`) → Plan C
- Backup/restore (`.meadowpack`) → Plan C
- "Why I missed it" reason chips UI (data model `missReason` already in v1) → Plan C
- Streak tracking + plant dormancy → Plan C
- TestFlight / EAS build pipeline → Plan C

**Type consistency:** `RatingValue`, `ApplyResult`, `useStudySession.rate` signature, and `RatingButtons.onRate` all align. `Card` shape from `db/schema` flows unchanged through `useStudySession` → individual card components. `MeadowDeck.deck` (Plan B input) is not used in this plan — only internal `Deck` type.

**Placeholder scan:** No "TBD" / "TODO" / "implement later" / "similar to Task N" left in the plan. Each step has the actual code.

---

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-05-07-foundation.md`. Two execution options:**

**1. Subagent-Driven (recommended)** — I dispatch a fresh subagent per task, review the diff between tasks, fast iteration. Best when the plan is long and you want me to keep oversight tight.

**2. Inline Execution** — I execute tasks in this session using executing-plans, batching related steps with checkpoints for you to review. Best when you want to watch every step happen and intervene quickly.

**Which approach?**
