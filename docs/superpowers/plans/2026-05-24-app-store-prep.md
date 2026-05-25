# App Store Prep — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Meadow Study v1.0.0 to the public App Store: scrub personal/dev copy from the app, swap verses to BSB with attribution, seed a sample deck on first launch, stand up a Vercel site for privacy/support, capture screenshots, and submit through App Store Connect.

**Architecture:** Five parallel tracks: (1) iOS app code changes in `meadow-beece`, (2) new `meadow-site` Next.js project deployed to Vercel, (3) Store-asset documents inside `meadow-beece/docs/store-assets/`, (4) automated + manual validation, (5) EAS build → TestFlight soak → App Store submission.

**Tech Stack:** Expo SDK 54, React Native 0.81, expo-router, expo-sqlite, drizzle-orm, ts-fsrs, Jest, EAS Build/Submit, Next.js App Router (for the Vercel site), Vercel CLI.

**Spec reference:** `docs/superpowers/specs/2026-05-24-app-store-prep-design.md`

---

## File Structure

### meadow-beece (this repo)

**Modify:**
- `lib/verses.ts` — swap 15 verse strings to BSB phrasing
- `app/settings/index.tsx` — scrub "Aleece" placeholder, dynamic version string, add Privacy/Support/Attribution rows in About
- `app/index.tsx` — change empty-state button label `Import from Claude` → `Import a deck`
- `app/_layout.tsx` — call `seedSampleDeckIfNeeded()` after migrations during startup
- `app.json` — bump version to `1.0.0`
- `package.json` — bump version to `1.0.0`
- `__tests__/lib/verses.test.ts` — add assertions for BSB phrasing

**Create:**
- `db/seedSampleDeck.ts` — sample deck seed logic with double guard (no decks AND no seed flag)
- `__tests__/db/seedSampleDeck.test.ts` — tests for seed guard logic
- `docs/store-assets/app-store-metadata.md` — copy-paste-ready listing fields
- `docs/store-assets/screenshot-plan.md` — screenshot capture checklist with sample seed data

### meadow-site (new separate repo, sibling directory)

**Create:**
- `app/page.tsx` — minimal landing
- `app/privacy/page.tsx` — privacy policy
- `app/support/page.tsx` — support page
- `app/layout.tsx` — root layout with consistent header/footer
- Standard Next.js scaffolding (`package.json`, `tsconfig.json`, etc.) via `create-next-app`

---

## Track 1: App Code

### Task 1.1: BSB verse swap

**Files:**
- Modify: `lib/verses.ts:9-28`
- Modify: `__tests__/lib/verses.test.ts`

- [ ] **Step 1: Add failing tests for BSB phrasing**

Append to `__tests__/lib/verses.test.ts`:

```typescript
describe('BSB phrasing', () => {
  const findByRef = (ref: string) => verses.find((v) => v.ref === ref);

  test('uses BSB wording for Philippians 4:13', () => {
    expect(findByRef('Philippians 4:13')?.text).toBe(
      'I can do all things through Christ who gives me strength.',
    );
  });

  test('uses BSB wording for Philippians 4:6-7', () => {
    expect(findByRef('Philippians 4:6-7')?.text).toBe('Be anxious for nothing.');
  });

  test('uses LORD (capitalized) where BSB does, not Lord', () => {
    expect(findByRef('Isaiah 40:31')?.text).toBe(
      'Those who wait upon the LORD will renew their strength.',
    );
    expect(findByRef('Proverbs 3:5-6')?.text).toBe(
      'Trust in the LORD with all your heart.',
    );
    expect(findByRef('Psalm 121:2')?.text).toBe('My help comes from the LORD.');
  });

  test('updates Psalm 46:5 phrasing', () => {
    expect(findByRef('Psalm 46:5')?.text).toBe('God is within her; she will not be moved.');
  });

  test('uses BSB wording for 2 Timothy 1:7', () => {
    expect(findByRef('2 Timothy 1:7')?.text).toBe(
      'God has not given us a spirit of fear, but of power, love, and self-control.',
    );
  });

  test('uses BSB wording for Galatians 6:9', () => {
    expect(findByRef('Galatians 6:9')?.text).toBe('Let us not grow weary in well-doing.');
  });

  test('uses BSB wording for James 1:5', () => {
    expect(findByRef('James 1:5')?.text).toBe(
      'If any of you lacks wisdom, he should ask God.',
    );
  });
});
```

- [ ] **Step 2: Run tests to confirm they fail**

Run: `npx jest __tests__/lib/verses.test.ts`
Expected: New `BSB phrasing` block fails (existing tests still pass).

- [ ] **Step 3: Update verse strings in `lib/verses.ts`**

Replace the `encouragements` array (lines 9–28) with:

```typescript
export const encouragements: Encouragement[] = [
  { text: 'I can do all things through Christ who gives me strength.', ref: 'Philippians 4:13', category: 'courage', kind: 'verse', weight: 5 },
  { text: 'Be anxious for nothing.', ref: 'Philippians 4:6-7', category: 'peace', kind: 'verse', weight: 3 },
  { text: 'Do not worry about tomorrow.', ref: 'Matthew 6:34', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'Be strong and courageous.', ref: 'Joshua 1:9', category: 'courage', kind: 'verse', weight: 2 },
  { text: 'Those who wait upon the LORD will renew their strength.', ref: 'Isaiah 40:31', category: 'endurance', kind: 'verse', weight: 2 },
  { text: 'Let us not grow weary in well-doing.', ref: 'Galatians 6:9', category: 'endurance', kind: 'verse', weight: 2 },
  { text: 'Trust in the LORD with all your heart.', ref: 'Proverbs 3:5-6', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'For I know the plans I have for you.', ref: 'Jeremiah 29:11', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'God is within her; she will not be moved.', ref: 'Psalm 46:5', category: 'courage', kind: 'verse', weight: 1 },
  { text: 'Cast all your anxiety on Him, because He cares for you.', ref: '1 Peter 5:7', category: 'peace', kind: 'verse', weight: 2 },
  { text: 'God has not given us a spirit of fear, but of power, love, and self-control.', ref: '2 Timothy 1:7', category: 'courage', kind: 'verse', weight: 2 },
  { text: 'Whatever you do, work at it with all your heart.', ref: 'Colossians 3:23', category: 'focus', kind: 'verse', weight: 1 },
  { text: 'If any of you lacks wisdom, he should ask God.', ref: 'James 1:5', category: 'focus', kind: 'verse', weight: 1 },
  { text: 'My help comes from the LORD.', ref: 'Psalm 121:2', category: 'peace', kind: 'verse', weight: 1 },
  { text: 'His mercies are new every morning.', ref: 'Lamentations 3:22-23', category: 'endurance', kind: 'verse', weight: 1 },
  { text: 'One question at a time.', ref: 'study note', category: 'focus', kind: 'note', weight: 2 },
  { text: 'Read slowly. Choose clearly. Keep going.', ref: 'study note', category: 'focus', kind: 'note', weight: 1 },
  { text: 'You only need the next right rep.', ref: 'study note', category: 'focus', kind: 'note', weight: 1 },
];
```

- [ ] **Step 4: Run tests to confirm they pass**

Run: `npx jest __tests__/lib/verses.test.ts`
Expected: All `verses` and `BSB phrasing` tests pass.

- [ ] **Step 5: Commit**

```bash
git add lib/verses.ts __tests__/lib/verses.test.ts
git commit -m "chore(verses): swap to BSB phrasing for App Store readiness"
```

---

### Task 1.2: Settings — scrub personal copy, dynamic version, add legal/attribution rows

**Files:**
- Modify: `app/settings/index.tsx`

- [ ] **Step 1: Add `expo-constants` and `Linking` imports**

At the top of `app/settings/index.tsx`, add:

```typescript
import { Linking } from 'react-native';
import Constants from 'expo-constants';
import { Shield, LifeBuoy, BookMarked } from 'lucide-react-native';
```

(Keep existing imports — these are additions.)

- [ ] **Step 2: Replace the "Aleece" placeholder**

Find line 222 (`placeholder="Aleece"`) and change to:

```typescript
placeholder="Your name"
```

- [ ] **Step 3: Replace hardcoded version string with dynamic version**

Find line 273 (the `meadow v0.1.0` text element) and change the `<Text>` block to:

```typescript
<Text style={{ color: theme.text, fontSize: 14, lineHeight: 20, fontWeight: '700' }}>
  Meadow Study v{Constants.expoConfig?.version ?? '1.0.0'}
</Text>
```

- [ ] **Step 4: Add Privacy / Support / Attribution rows in the About section**

After the existing About card (after the closing `</View>` that follows the `CornerVine`), and BEFORE the closing `</ScrollView>`, add a new section:

```typescript
{sectionLabel('Legal & Scripture')}
<View style={{ gap: 9 }}>
  <SettingsRow
    icon={<Shield size={18} color={theme.accent} strokeWidth={2} />}
    title="Privacy Policy"
    body="Read how Meadow Study handles your data."
    onPress={() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      void Linking.openURL('https://meadow-study.vercel.app/privacy');
    }}
  />
  <SettingsRow
    icon={<LifeBuoy size={18} color={theme.accent} strokeWidth={2} />}
    title="Support"
    body="Get help or contact Mishal."
    onPress={() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      void Linking.openURL('https://meadow-study.vercel.app/support');
    }}
  />
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: theme.surface,
      borderRadius: 14,
      padding: 13,
      borderWidth: 1,
      borderColor: theme.border,
    }}
  >
    <View
      style={{
        width: 38,
        height: 38,
        borderRadius: 13,
        backgroundColor: theme.accentSoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <BookMarked size={18} color={theme.accent} strokeWidth={2} />
    </View>
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text style={{ color: theme.text, fontSize: 14, fontWeight: '700', marginBottom: 3 }}>
        Scripture
      </Text>
      <Text style={{ color: theme.textMuted, fontSize: 12, lineHeight: 17 }}>
        Berean Standard Bible, public domain.
      </Text>
    </View>
  </View>
</View>
```

- [ ] **Step 5: Run typecheck**

Run: `npx tsc --noEmit`
Expected: No new type errors. (Pre-existing errors unrelated to this task can be left.)

- [ ] **Step 6: Manual smoke test**

Run: `npx expo start --ios` (or `--android`) and navigate to Settings.
Verify:
- Name field shows "Your name" as the placeholder
- About card shows "Meadow Study v1.0.0" (assumes Task 1.6 has run, otherwise shows current version)
- New Legal & Scripture section appears with three rows
- Tapping Privacy or Support opens the browser to the right URL (URL may 404 until Track 2 is deployed — that's expected)

- [ ] **Step 7: Commit**

```bash
git add app/settings/index.tsx
git commit -m "feat(settings): scrub personal copy, add Privacy/Support/Attribution rows"
```

---

### Task 1.3: Fix stale "Import from Claude" empty-state button

**Files:**
- Modify: `app/index.tsx:151`

- [ ] **Step 1: Update the button label**

Find line 151 (`<Text ...>Import from Claude</Text>`) and change the text to:

```typescript
<Text style={{ color: theme.accent, fontWeight: '700', fontSize: 14 }}>Import a deck</Text>
```

- [ ] **Step 2: Manual verification**

To see the empty state quickly, temporarily delete all decks from the dev simulator (Settings → reset, or wipe app data). Confirm the button now reads "Import a deck."

- [ ] **Step 3: Commit**

```bash
git add app/index.tsx
git commit -m "fix(home): empty-state button copy 'Import from Claude' -> 'Import a deck'"
```

---

### Task 1.4: Sample deck seed module + tests

**Files:**
- Create: `db/seedSampleDeck.ts`
- Create: `__tests__/db/seedSampleDeck.test.ts`

**Guard rule (from Codex):** Do not seed if (a) any deck/folder exists OR (b) the `initial_seed_done` setting is `'1'`.

- [ ] **Step 1: Write the failing tests**

Create `__tests__/db/seedSampleDeck.test.ts`:

```typescript
import { seedSampleDeckIfNeeded } from '@/db/seedSampleDeck';
import { db } from '@/db/client';
import { decks, cards, settings } from '@/db/schema';
import { readSetting } from '@/db/settingsStore';

async function clearAll() {
  await db.delete(cards);
  await db.delete(decks);
  await db.delete(settings);
}

describe('seedSampleDeckIfNeeded', () => {
  beforeEach(async () => {
    await clearAll();
  });

  test('seeds a sample deck on a truly empty install', async () => {
    await seedSampleDeckIfNeeded();
    const allDecks = await db.select().from(decks);
    const allCards = await db.select().from(cards);
    expect(allDecks).toHaveLength(1);
    expect(allDecks[0]!.name).toBe('Sample: Meadow Basics');
    expect(allDecks[0]!.kind).toBe('deck');
    expect(allCards.length).toBeGreaterThanOrEqual(3);
    expect(allCards.length).toBeLessThanOrEqual(5);
    const flag = await readSetting('initial_seed_done');
    expect(flag).toBe('1');
  });

  test('does not seed if any deck already exists', async () => {
    await db.insert(decks).values({
      id: 'existing',
      name: 'Aleece personal deck',
      color: '#55785D',
      kind: 'deck',
      sortIndex: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    await seedSampleDeckIfNeeded();
    const allDecks = await db.select().from(decks);
    expect(allDecks).toHaveLength(1);
    expect(allDecks[0]!.name).toBe('Aleece personal deck');
  });

  test('does not seed if any folder already exists', async () => {
    await db.insert(decks).values({
      id: 'folder-existing',
      name: 'School',
      color: '#A6B8AA',
      kind: 'folder',
      sortIndex: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    await seedSampleDeckIfNeeded();
    const allDecks = await db.select().from(decks);
    expect(allDecks).toHaveLength(1);
    expect(allDecks[0]!.name).toBe('School');
  });

  test('does not seed if initial_seed_done flag is set, even when empty', async () => {
    await db.insert(settings).values({ key: 'initial_seed_done', value: '1' });
    await seedSampleDeckIfNeeded();
    const allDecks = await db.select().from(decks);
    expect(allDecks).toHaveLength(0);
  });

  test('is idempotent — running twice does not create two sample decks', async () => {
    await seedSampleDeckIfNeeded();
    await seedSampleDeckIfNeeded();
    const allDecks = await db.select().from(decks);
    expect(allDecks).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Run tests to confirm they fail**

Run: `npx jest __tests__/db/seedSampleDeck.test.ts`
Expected: All tests fail with "Cannot find module '@/db/seedSampleDeck'".

- [ ] **Step 3: Implement the seed module**

Create `db/seedSampleDeck.ts`:

```typescript
import * as Crypto from 'expo-crypto';
import { db } from './client';
import { decks, cards } from './schema';
import { readSetting, writeSetting } from './settingsStore';

const SEED_FLAG_KEY = 'initial_seed_done';

interface SampleCard {
  type: 'basic' | 'cloze' | 'mcq';
  front?: string;
  back?: string;
  clozeText?: string;
  clozeIndex?: number;
  stem?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
}

const SAMPLE_DECK_NAME = 'Sample: Meadow Basics';
const SAMPLE_DECK_COLOR = '#55785D';
const SAMPLE_DECK_EMOJI = '🌱';

const SAMPLE_CARDS: SampleCard[] = [
  {
    type: 'basic',
    front: 'What is spaced repetition?',
    back: 'A study technique where you review information at gradually increasing intervals to move it into long-term memory.',
  },
  {
    type: 'basic',
    front: 'How do you rate a card in Meadow Study?',
    back: 'After the card is revealed, tap Again, Hard, Good, or Easy. The FSRS algorithm uses your rating to schedule the next review.',
  },
  {
    type: 'cloze',
    clozeText: 'Meadow Study uses the {{c1::FSRS}} algorithm to schedule reviews.',
    clozeIndex: 1,
  },
  {
    type: 'mcq',
    stem: 'Which file types can Meadow Study import?',
    options: ['Only .meadow files', '.apkg, .json, and .meadow', 'CSV files only', 'PDF files'],
    correctIndex: 1,
    explanation: 'Meadow Study reads Anki .apkg files, .json deck exports, and .meadow deck packs.',
  },
  {
    type: 'basic',
    front: 'Where is your study data stored?',
    back: 'On your device only. Meadow Study has no accounts, no sync, no analytics, and nothing leaves your phone.',
  },
];

function buildNewCardFsrsFields(now: number) {
  return {
    due: now,
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    learningSteps: 0,
    state: 0,
    lastReview: null,
  };
}

export async function seedSampleDeckIfNeeded(): Promise<void> {
  const flag = await readSetting(SEED_FLAG_KEY);
  if (flag === '1') return;

  const existing = await db.select({ id: decks.id }).from(decks).limit(1);
  if (existing.length > 0) {
    await writeSetting(SEED_FLAG_KEY, '1');
    return;
  }

  const now = Date.now();
  const deckId = Crypto.randomUUID();

  await db.insert(decks).values({
    id: deckId,
    name: SAMPLE_DECK_NAME,
    color: SAMPLE_DECK_COLOR,
    emoji: SAMPLE_DECK_EMOJI,
    kind: 'deck',
    sortIndex: 0,
    createdAt: now,
    updatedAt: now,
  });

  for (const sample of SAMPLE_CARDS) {
    await db.insert(cards).values({
      id: Crypto.randomUUID(),
      deckId,
      type: sample.type,
      front: sample.front ?? null,
      back: sample.back ?? null,
      clozeText: sample.clozeText ?? null,
      clozeIndex: sample.clozeIndex ?? null,
      stem: sample.stem ?? null,
      options: sample.options ?? null,
      correctIndex: sample.correctIndex ?? null,
      explanation: sample.explanation ?? null,
      createdAt: now,
      updatedAt: now,
      ...buildNewCardFsrsFields(now),
    });
  }

  await writeSetting(SEED_FLAG_KEY, '1');
}
```

- [ ] **Step 4: Run tests to confirm they pass**

Run: `npx jest __tests__/db/seedSampleDeck.test.ts`
Expected: All 5 tests pass.

- [ ] **Step 5: Run typecheck**

Run: `npx tsc --noEmit`
Expected: No new errors related to seedSampleDeck.

- [ ] **Step 6: Commit**

```bash
git add db/seedSampleDeck.ts __tests__/db/seedSampleDeck.test.ts
git commit -m "feat(db): seedSampleDeckIfNeeded with double-guard (empty + flag)"
```

---

### Task 1.5: Wire seed into app startup

**Files:**
- Modify: `app/_layout.tsx:14`, `app/_layout.tsx:52-60`

- [ ] **Step 1: Import the seed function**

In `app/_layout.tsx`, add to the imports near line 14:

```typescript
import { seedSampleDeckIfNeeded } from '@/db/seedSampleDeck';
```

- [ ] **Step 2: Call seed after migrations**

Replace the `useEffect` block (lines 52–60) with:

```typescript
  useEffect(() => {
    runMigrations()
      .then(() => seedSampleDeckIfNeeded())
      .then(() => useSettings.getState().hydrate())
      .then(() => setReady(true))
      .catch((err) => {
        console.error('Migration/seed/hydrate failed:', err);
        setReady(true);
      });
  }, []);
```

- [ ] **Step 3: Manual fresh-install verification**

In the iOS simulator:
1. Run: `npx expo start --ios`
2. In the simulator, delete the Meadow app icon to clear app storage.
3. Re-launch via `npx expo start --ios`.
4. After the splash, the home screen should show the "Sample: Meadow Basics" deck with 5 cards.
5. Tap into the deck and confirm: 3 basic cards, 1 cloze card, 1 MCQ card.
6. Delete the sample deck. Force-quit and re-launch the app.
7. Confirm the home screen is empty (the deck was NOT re-seeded because the flag is set).

- [ ] **Step 4: Commit**

```bash
git add app/_layout.tsx
git commit -m "feat(startup): seed sample deck after migrations on fresh install"
```

---

### Task 1.6: Version bump to 1.0.0

**Files:**
- Modify: `app.json:6`
- Modify: `package.json:3`

- [ ] **Step 1: Update `app.json` version**

Change line 6 in `app.json`:

```json
"version": "1.0.0",
```

- [ ] **Step 2: Update `package.json` version**

Change line 3 in `package.json`:

```json
"version": "1.0.0",
```

- [ ] **Step 3: Verify in app**

Run: `npx expo start --ios` and navigate to Settings → About. Confirm "Meadow Study v1.0.0" displays.

- [ ] **Step 4: Commit**

```bash
git add app.json package.json
git commit -m "chore(release): bump to 1.0.0 for App Store submission"
```

---

## Track 2: Vercel Site (separate repo `meadow-site`)

These tasks run in a **new directory** outside `meadow-beece`. Suggested location: `C:\Users\misha\Documents\Code\meadow-site\`.

### Task 2.1: Scaffold Next.js project

**Files:**
- Create: `meadow-site/` directory with Next.js App Router scaffold

- [ ] **Step 1: Create the project**

In a terminal, from `C:\Users\misha\Documents\Code\`:

```bash
npx create-next-app@latest meadow-site --typescript --tailwind --app --no-src-dir --no-eslint --import-alias "@/*"
```

When prompted, accept defaults. The resulting directory should have `app/`, `public/`, `next.config.ts`, `package.json`, `tsconfig.json`, etc.

- [ ] **Step 2: Initialize git**

```bash
cd meadow-site
git init
git add -A
git commit -m "chore: initialize meadow-site Next.js scaffold"
```

---

### Task 2.2: Privacy page

**Files:**
- Create: `meadow-site/app/privacy/page.tsx`

- [ ] **Step 1: Create the privacy page**

Create `meadow-site/app/privacy/page.tsx`:

```tsx
export const metadata = {
  title: 'Privacy Policy — Meadow Study',
  description: 'Privacy policy for the Meadow Study flashcard app.',
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 prose prose-neutral">
      <h1>Meadow Study — Privacy Policy</h1>
      <p>
        <em>Last updated: May 24, 2026</em>
      </p>

      <p>
        Meadow Study is a flashcard study app that runs entirely on your device.
        We respect your privacy and have designed the app to collect as little
        information as possible.
      </p>

      <h2>What we collect</h2>
      <p>
        Nothing. Meadow Study has no user accounts, no analytics, no crash
        reporting, no advertising identifiers, and no third-party trackers.
      </p>

      <h2>What stays on your device</h2>
      <p>
        Your decks, cards, study history, and settings are stored locally in
        the app&apos;s private storage. They never leave your device unless
        you explicitly export or share them.
      </p>

      <h2>Imported files</h2>
      <p>
        When you import an Anki, JSON, or Meadow deck file, the file is read on
        your device and the cards are stored locally. The file itself is not
        uploaded anywhere.
      </p>

      <h2>Network access</h2>
      <p>
        Meadow Study does not upload your decks, cards, settings, or study
        history. The only outbound network use is when you explicitly tap a
        link in Settings to view this privacy policy or the support page in a
        browser.
      </p>

      <h2>Children</h2>
      <p>
        Meadow Study is rated 4+ and is safe for all ages. We do not knowingly
        collect any personal information from anyone, including children.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If we change anything, the updated policy will appear at this URL with
        a new &ldquo;Last updated&rdquo; date.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy:{' '}
        <a href="mailto:mishalpalakuniyil@gmail.com">
          mishalpalakuniyil@gmail.com
        </a>
      </p>
    </main>
  );
}
```

- [ ] **Step 2: Local verification**

Run from `meadow-site/`:

```bash
npm run dev
```

Open `http://localhost:3000/privacy` and confirm the page renders.

- [ ] **Step 3: Commit**

```bash
git add app/privacy/page.tsx
git commit -m "feat(privacy): add privacy policy page"
```

---

### Task 2.3: Support page

**Files:**
- Create: `meadow-site/app/support/page.tsx`

- [ ] **Step 1: Create the support page**

Create `meadow-site/app/support/page.tsx`:

```tsx
export const metadata = {
  title: 'Support — Meadow Study',
  description: 'Help and support for the Meadow Study flashcard app.',
};

export default function SupportPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 prose prose-neutral">
      <h1>Meadow Study — Support</h1>

      <p>Thanks for using Meadow Study. Here&apos;s how to get help.</p>

      <h2>Getting started</h2>
      <ol>
        <li>
          Open the app. Your decks appear on the home screen under the{' '}
          <strong>Library</strong> section.
        </li>
        <li>
          To add a new deck, open <strong>Settings &rarr; Import decks</strong>{' '}
          and pick an Anki, JSON, or Meadow file. Or tap{' '}
          <strong>New folder</strong> on the home screen to organize what&apos;s
          already there.
        </li>
        <li>From the home screen, tap a deck to start a study session.</li>
      </ol>

      <h2>Importing decks</h2>
      <p>Meadow Study supports:</p>
      <ul>
        <li>
          <code>.apkg</code> files from Anki
        </li>
        <li>
          <code>.json</code> files in the Meadow format
        </li>
        <li>
          <code>.meadow</code> deck packs
        </li>
      </ul>
      <p>
        If an Anki file uses media (images / audio), media is skipped — only
        the card text is imported.
      </p>

      <h2>Study modes</h2>
      <p>
        Cards can be basic (front / back), cloze deletion, or multiple choice.
        Meadow Study uses the FSRS scheduling algorithm to decide when you
        should see each card next.
      </p>

      <h2>Common questions</h2>
      <p>
        <strong>Where is my data stored?</strong> On your device only. Nothing
        is sent to a server.
      </p>
      <p>
        <strong>Can I sync between devices?</strong> Sync and backup are not
        available yet.
      </p>
      <p>
        <strong>I lost a deck.</strong> Decks are stored locally — uninstalling
        the app will delete them. There&apos;s no cloud backup.
      </p>

      <h2>Contact</h2>
      <p>
        Email:{' '}
        <a href="mailto:mishalpalakuniyil@gmail.com">
          mishalpalakuniyil@gmail.com
        </a>
        <br />
        Response time: within a few days.
      </p>
    </main>
  );
}
```

- [ ] **Step 2: Local verification**

Open `http://localhost:3000/support` and confirm the page renders.

- [ ] **Step 3: Commit**

```bash
git add app/support/page.tsx
git commit -m "feat(support): add support page"
```

---

### Task 2.4: Landing page

**Files:**
- Modify: `meadow-site/app/page.tsx`

- [ ] **Step 1: Replace the default landing page**

Replace the contents of `meadow-site/app/page.tsx` with:

```tsx
import Link from 'next/link';

export const metadata = {
  title: 'Meadow Study — a gentle flashcard app',
  description:
    'A calm, offline flashcard app with Anki import and FSRS scheduling.',
};

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-neutral-900">
        Meadow Study
      </h1>
      <p className="mt-4 text-lg text-neutral-700">
        A gentle flashcard app. Import your Anki decks, study at your own pace
        with FSRS scheduling, and keep everything on your device.
      </p>
      <p className="mt-6 text-base text-neutral-600">
        Made with care by Mishal.
      </p>
      <div className="mt-12 flex gap-6 text-sm">
        <Link
          href="/privacy"
          className="text-neutral-700 underline underline-offset-4 hover:text-neutral-900"
        >
          Privacy
        </Link>
        <Link
          href="/support"
          className="text-neutral-700 underline underline-offset-4 hover:text-neutral-900"
        >
          Support
        </Link>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Local verification**

Open `http://localhost:3000/` and confirm the landing page renders with both nav links.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat(landing): minimal Meadow Study landing page"
```

---

### Task 2.5: Deploy to Vercel and verify

**Files:** (none — deployment step)

- [ ] **Step 1: Install Vercel CLI if needed**

```bash
npm install -g vercel
```

(Skip if `vercel --version` already works.)

- [ ] **Step 2: Deploy**

From `meadow-site/`:

```bash
vercel
```

When prompted:
- Set up and deploy: **yes**
- Scope: pick your personal account (not MMI)
- Link to existing project: **no**
- Project name: `meadow-study`
- Directory: `./`
- Override settings: **no**

Vercel will produce a preview URL like `meadow-study-abc123.vercel.app`.

- [ ] **Step 3: Promote to production**

```bash
vercel --prod
```

This sets the canonical URL: `meadow-study.vercel.app` (or whatever the project name resolved to). If it differs, update §3.1 of the spec and Task 1.2's Privacy/Support `Linking.openURL` calls to match the actual deployed URL.

- [ ] **Step 4: Verify the three URLs work**

In a browser:
- `https://meadow-study.vercel.app/` — landing renders
- `https://meadow-study.vercel.app/privacy` — privacy renders
- `https://meadow-study.vercel.app/support` — support renders

All should be HTTPS and return 200.

- [ ] **Step 5: Push to a GitHub repo (optional but recommended)**

Create a new public or private GitHub repo `meadow-site`, then from `meadow-site/`:

```bash
git remote add origin https://github.com/<your-username>/meadow-site.git
git branch -M main
git push -u origin main
```

In Vercel dashboard, link the project to the GitHub repo for auto-deploys.

---

## Track 3: Store Assets

### Task 3.1: App Store Connect metadata document

**Files:**
- Create: `docs/store-assets/app-store-metadata.md` (in `meadow-beece` repo)

- [ ] **Step 1: Create the metadata reference doc**

Create `docs/store-assets/app-store-metadata.md`:

```markdown
# App Store Connect — Metadata (v1.0.0 submission)

Copy-paste-ready values for every field in App Store Connect when filling out
the v1.0.0 listing for Meadow Study. Source of truth for keywords, description,
review notes, etc. Update this file (not App Store Connect) when iterating.

## App Information

- **Name:** Meadow Study
- **Subtitle:** Gentle flashcard study
- **Bundle ID:** com.mishal.meadow
- **SKU:** meadow-study-001
- **Primary language:** English (U.S.)
- **Category — Primary:** Education
- **Category — Secondary:** Productivity
- **Content rights:** Does not use third-party content (we use BSB which is
  public domain — declared in app's About).

## Pricing & Availability

- **Price:** Free
- **Availability:** All territories
- **Release type:** Manually release after approval

## App Privacy

- **Data collection:** Data Not Collected
- **Tracking:** No
- (Apple's privacy questionnaire — all "no" answers given the verified absence
  of analytics, accounts, crash reporting, third-party SDKs.)

## URLs

- **Privacy Policy URL:** https://meadow-study.vercel.app/privacy
- **Support URL:** https://meadow-study.vercel.app/support
- **Marketing URL:** https://meadow-study.vercel.app/ (optional)

## Version Information (v1.0.0)

### Description

Meadow Study is a calm flashcard app for people who want to learn without the noise.

Import your Anki decks or build your own. Study at your own pace with the FSRS spaced-repetition algorithm — Meadow Study figures out when each card should come back, so you don't have to.

Features
• Basic cards, cloze deletion, and multiple choice
• Import .apkg (Anki), .json, and .meadow deck files
• Organize decks into folders
• FSRS scheduling — modern spaced repetition that adapts to you
• Daily verse and encouragement (optional, can be turned off)
• Two themes — a gentle daylight palette and a soft dark mode
• Your decks, cards, settings, and study history stay on your device — nothing is uploaded
• No accounts, no tracking, no ads

What you won't find
No login. No subscription. No analytics. Your study data never leaves your phone.

Meadow Study is designed for quiet, focused study sessions. Whether you're learning a language, preparing for an exam, or memorizing scripture, it tries to feel like a small green moment in your day.

### Promotional text (170 char)

Import Anki decks, study with FSRS, and keep everything on your device. Quiet, offline, and free.

### Keywords (100 char, comma-separated, no spaces)

flashcards,anki,study,spaced,repetition,fsrs,review,mcq,cloze,offline,calm,bible

### What's New

Hello, App Store! Meadow Study launches with deck import, FSRS scheduling, basic/cloze/MCQ cards, folders, and a gentle daily verse. Built for calm, focused study.

### Support email

mishalpalakuniyil@gmail.com

### Copyright

© 2026 Mishal Palakuniyil

## App Review Information

### Sign-in required

No.

### Contact info

- Name: Mishal Palakuniyil
- Email: mishalpalakuniyil@gmail.com
- Phone: (fill in at submission time)

### Review notes

Meadow Study is a fully offline flashcard app. No login or account is required.

To test the app:
1. Open the app. A sample deck named "Sample: Meadow Basics" is pre-loaded.
2. Tap the deck on the home screen to start a study session.
3. Rate cards with the buttons at the bottom (Again / Hard / Good / Easy).
4. Return home to see updated review counts.

To test deck import:
1. Open Settings → Import decks (or tap Import on the Library screen).
2. Pick any Anki .apkg, .json, or .meadow file from Files. Reviewer can use
   any small Anki deck downloaded from ankiweb.net for testing.

Privacy: Meadow Study does not collect data. No analytics, no accounts, no
third-party SDKs. Meadow Study does not upload your decks, cards, settings,
or study history. (The only outbound network use is when the user explicitly
taps a link in Settings to view the privacy policy or support page in a
browser.)

File type association: Meadow Study registers `.meadow` as a UTI for deck
packs. Opening one from Files imports it.

### Demo account

Not required.

### Encryption export

Already declared in `app.json`: `usesNonExemptEncryption: false`.

## Age rating

Filled out via App Store Connect's questionnaire — answer "None" to every
content category. Resulting rating: 4+.
```

- [ ] **Step 2: Commit**

```bash
git add docs/store-assets/app-store-metadata.md
git commit -m "docs(store): App Store Connect metadata reference for v1.0.0"
```

---

### Task 3.2: Screenshot plan with seed data

**Files:**
- Create: `docs/store-assets/screenshot-plan.md`

- [ ] **Step 1: Create the screenshot plan**

Create `docs/store-assets/screenshot-plan.md`:

```markdown
# Screenshots Plan — App Store v1.0.0

## Target device

iPhone 16 Pro Max (6.9" — 1320 × 2868 px). App Store Connect auto-scales for
older iPhone sizes. Capture on a real device or the iOS simulator's 6.9"
preset.

## Seed content to type in before capturing

Before screenshots, populate the app with this neutral content. Use any
account/device; just don't capture Aleece's personal decks.

### Folders

- `School` (color: green)
- `Languages` (color: lavender)

### Decks (under `School` folder)

1. `Anatomy 101` — 8 cards, all basic, e.g.:
   - "What is the longest bone in the human body?" / "Femur"
   - "How many chambers does the heart have?" / "Four"
   - …add 6 more neutral textbook-style cards
2. `Biochem Terms` — 6 cards, mix of basic and cloze:
   - Cloze: "The {{c1::Krebs}} cycle takes place in the mitochondria."
   - Basic: "What does ATP stand for?" / "Adenosine triphosphate"
   - …add 4 more

### Decks (under `Languages` folder)

3. `French Vocabulary` — 5 cards, basic:
   - "bonjour" / "hello"
   - "merci" / "thank you"
   - …3 more

### Deck at root (no folder)

4. `Sample: Meadow Basics` — leave the seeded sample deck

Total: 4 decks, 2 folders, ~20 cards. Plenty for varied screenshots.

## The 5 screenshots, in order

### 1. Home — Today & decks

**What's on screen:** Garden card with "Today" review count (~10 cards across decks), verse strip with a BSB verse, Library section showing both folders and the root sample deck.

**Setup:** Make sure at least one card in each deck is due (rate a few cards "Again" the day before, or use the simulator's clock).

**Caption (optional):** "Today, gently."

### 2. Library — Folders open

**What's on screen:** The `School` folder opened, showing `Anatomy 101` and `Biochem Terms` with due counts and emoji.

**Caption:** "Decks, organized."

### 3. Study — MCQ mid-question

**What's on screen:** Open `Sample: Meadow Basics`, advance to the MCQ card ("Which file types can Meadow Study import?"), capture *before* selecting an answer. All 4 options visible.

**Caption:** "Multiple choice."

### 4. Study — Basic card with FSRS rating row

**What's on screen:** Reveal a basic card in `Anatomy 101` ("What is the longest bone in the human body?" → "Femur"), with the Again/Hard/Good/Easy buttons visible at the bottom.

**Caption:** "FSRS-paced review."

### 5. Session complete

**What's on screen:** Finish a short study session and capture the completion screen with botanical motif and stats.

**Caption:** "Done. Well done."

## Capture process

1. Run a production-flavored build on a real iPhone or the simulator.
2. Use iOS's built-in screenshot (volume up + side button, or Cmd+S in
   simulator).
3. Verify each screenshot is 1320 × 2868 (or 1290 × 2796 for 6.7" — also
   acceptable; App Store Connect can fall back).
4. Optionally add captions using Figma / Canva, but plain unedited screenshots
   are fine for v1.0.
5. Save to `docs/store-assets/screenshots/` in this repo for reference.

## Final check before upload

- No personal names (Aleece, etc.) visible anywhere
- No real medical/private content
- Status bar shows full battery + Wi-Fi + 9:41 AM (Apple's traditional time)
  — use the simulator's "Status Bar Override" feature or take in Airplane mode
  with a charged device.
```

- [ ] **Step 2: Commit**

```bash
git add docs/store-assets/screenshot-plan.md
git commit -m "docs(store): screenshot plan with seed content and capture process"
```

---

## Track 4: Validation

### Task 4.1: Typecheck

- [ ] **Step 1: Run typecheck**

From `meadow-beece/`:

```bash
npx tsc --noEmit
```

Expected: Clean exit. If there are pre-existing errors unrelated to this work, note them and move on. If our changes introduced any new errors, fix them before continuing.

---

### Task 4.2: Lint

- [ ] **Step 1: Run lint**

```bash
npm run lint
```

Expected: Clean exit, or only warnings that existed before our work. New errors (especially unused imports from Task 1.2) must be cleaned up.

---

### Task 4.3: Jest

- [ ] **Step 1: Run full test suite**

```bash
npm test
```

Expected: All tests pass, including the new `BSB phrasing` block in `verses.test.ts` and all five tests in `seedSampleDeck.test.ts`.

If any pre-existing test fails because the previous verse strings were referenced, update those tests to match the new BSB phrasing.

---

### Task 4.4: Fresh-install seed test on simulator

- [ ] **Step 1: Wipe simulator app storage**

In iOS Simulator menu: Device → Erase All Content and Settings. Or just long-press the app icon and Delete App.

- [ ] **Step 2: Launch app and verify seed**

```bash
npx expo start --ios
```

After splash, home screen should show exactly one deck named "Sample: Meadow Basics" with 5 cards (3 basic, 1 cloze, 1 MCQ).

- [ ] **Step 3: Verify guard — delete and re-launch**

In the app, swipe to delete the sample deck. Force-quit the app via simulator (Hardware → Home, then double-tap home and swipe up). Re-launch.

Expected: Home shows empty state with the new "Import a deck" button (Task 1.3). The sample deck is NOT re-seeded.

- [ ] **Step 4: Verify guard — pre-existing deck**

Erase the app, then before launching, manually verify the seed only runs on truly empty installs (this is implicitly checked by Task 4.3's automated tests, but worth one manual pass).

---

### Task 4.5: TestFlight smoke test (after Task 5.1 build is up)

- [ ] **Step 1: Install rc1 from TestFlight on real device**

After Task 5.1 produces a TestFlight build, install on a real iPhone via the TestFlight app.

- [ ] **Step 2: Smoke test checklist**

Verify on real hardware:
- [ ] App launches without crash
- [ ] Sample deck is seeded on a fresh install
- [ ] Settings page shows "Meadow Study v1.0.0"
- [ ] Settings → Privacy Policy opens the deployed Vercel URL in Safari
- [ ] Settings → Support opens the deployed Vercel URL in Safari
- [ ] Empty-state button (after deleting sample deck) says "Import a deck"
- [ ] Verse strip on home shows a BSB-phrased verse
- [ ] Scripture attribution row in Settings reads "Berean Standard Bible, public domain"
- [ ] `.meadow` file from Files → Open in Meadow Study imports successfully
- [ ] Anki `.apkg` file imports (download a small one from ankiweb.net for the test)
- [ ] Sample MCQ card works (correct + wrong answers both flow through)

---

## Track 5: Release

### Task 5.1: EAS build 1.0.0-rc1

**Files:** (none, but `eas.json` already configured)

- [ ] **Step 1: Ensure logged into EAS**

```bash
npx eas-cli whoami
```

If not logged in:

```bash
npx eas-cli login
```

- [ ] **Step 2: Run production build**

```bash
npx eas-cli build --platform ios --profile production
```

EAS will auto-increment the build number (per `eas.json` `autoIncrement: true`). The build runs remotely (~15–25 minutes).

- [ ] **Step 3: Wait for build and grab artifact URL**

Monitor in the EAS dashboard or terminal. When done, EAS prints the `.ipa` URL.

- [ ] **Step 4: Submit to TestFlight**

```bash
npx eas-cli submit --platform ios --latest
```

When prompted:
- Apple ID / app-specific password: provide
- App Store Connect app: select the existing Meadow Study app record

Wait for Apple to process the build (~5–15 minutes). It'll appear in TestFlight under "iOS Builds" once processed.

- [ ] **Step 5: Enable TestFlight build for existing public link**

In App Store Connect → TestFlight → External Testing → Public Link → ensure the new build is enabled for the existing public link group. Aleece's link continues to work; she'll be prompted to update.

---

### Task 5.2: Soak window (Aleece tests for at least 1 week)

- [ ] **Step 1: Notify Aleece**

Send a short message: "Push v1.0.0-rc1 to her TestFlight. Try it as you normally would, flag anything that feels off — empty deck state, privacy/support links, the new sample deck, etc."

- [ ] **Step 2: Wait 7+ days**

Don't submit to App Store yet. Use this window to:
- Capture screenshots (Task 3.2's plan)
- Finalize App Store Connect metadata (Task 3.1's doc)
- Fix any bugs Aleece surfaces (loop back through relevant Track 1 tasks if needed; rebuild as `1.0.0-rc2` etc.)

- [ ] **Step 3: Re-run Task 4.5 smoke test on the soaked build**

---

### Task 5.3: Fill App Store Connect metadata

**Files:** Source is `docs/store-assets/app-store-metadata.md` from Task 3.1.

- [ ] **Step 1: Open App Store Connect**

Go to https://appstoreconnect.apple.com → My Apps → Meadow Study → 1.0.0 Prepare for Submission.

- [ ] **Step 2: Fill every field**

Open `docs/store-assets/app-store-metadata.md` and copy each value into the corresponding App Store Connect field:
- Name / Subtitle
- Promotional text
- Description
- Keywords
- Support URL / Marketing URL / Privacy Policy URL
- Category (primary + secondary)
- Pricing & Availability
- App Review Information (notes, contact)
- Encryption export declaration (already in `app.json`)

- [ ] **Step 3: Upload screenshots**

Use the 5 captures from Task 3.2. Upload to the 6.9" iPhone slot. App Store Connect will auto-fill smaller sizes.

- [ ] **Step 4: Complete the App Privacy questionnaire**

All answers: Data Not Collected, no tracking. (Each section asks the same kinds of questions — go through systematically.)

- [ ] **Step 5: Age rating**

Click "Edit" on Age Rating. Answer "None" to every content category. Result: 4+.

- [ ] **Step 6: Set release option**

Under "Version Release," choose **Manually release this version**. This lets you control the launch moment after Apple approves.

- [ ] **Step 7: Attach the build**

Under "Build," click + and select the soaked TestFlight build (e.g., 1.0.0 (3)).

- [ ] **Step 8: Save**

Click Save in the top right.

---

### Task 5.4: Submit for review

- [ ] **Step 1: Submit**

Click "Add for Review" → "Submit to App Review" at the top right of the version page.

- [ ] **Step 2: Monitor status**

App Review status appears in App Store Connect. Typical turnaround:
- "Waiting for Review": within hours
- "In Review": 1–24 hours, usually less
- "Pending Developer Release" (on approval) OR "Rejected" (with reasons)

If rejected: read the message carefully, address the specific issue, resubmit. Most rejections at this scope are about review notes or metadata, not code.

---

### Task 5.5: Release

- [ ] **Step 1: Final sanity check after approval**

Once status is "Pending Developer Release":
- Verify the App Store preview looks right (visit App Store Connect → preview)
- Confirm the production Vercel URLs still work
- Confirm Aleece's TestFlight still works (it should keep working independent of public release)

- [ ] **Step 2: Click "Release this version"**

In App Store Connect → version → top right. The app appears in the App Store within a few hours, usually faster.

- [ ] **Step 3: Verify on the App Store**

Search "Meadow Study" on a real device's App Store. Confirm listing, install, run.

- [ ] **Step 4: Commit a "shipped" tag in the meadow-beece repo**

```bash
git tag -a v1.0.0 -m "App Store release"
git push origin v1.0.0
```

Shipped.

---

## Self-Review Notes

The plan was checked against the spec:

- **§2 locked decisions:** all covered — name (3.1/Task 5.3), subtitle (5.3), bundle ID (no change needed), category (5.3), pricing (5.3), age (5.3), encryption (5.3), privacy nutrition (5.3), hosting (Track 2), support email (1.2 + 5.3), scripture attribution (1.2 + 1.1), sample deck (1.4/1.5), release type (5.3).
- **§3 code changes:** Settings (1.2), `index.tsx` empty state (1.3), `verses.ts` (1.1), seed (1.4/1.5), version bump (1.6).
- **§4 BSB mapping:** baked into Task 1.1's code block.
- **§5 web property:** Tasks 2.1–2.5.
- **§6 App Store metadata:** Task 3.1's doc + Task 5.3's data entry.
- **§7 screenshots:** Task 3.2's plan + Task 5.3's upload.
- **§9 submission sequence:** Tracks 4 + 5.

No placeholders. No "TBD" or "implement later." Type/method names match across tasks (`seedSampleDeckIfNeeded`, `SEED_FLAG_KEY = 'initial_seed_done'`).
