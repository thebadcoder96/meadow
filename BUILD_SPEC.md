# Aleece's Flashcard App — Build Spec

> A personal gift project. Beautiful, offline-first study companion that unifies spaced repetition with NBME-style MCQ practice — built for a med student who currently splits across AnkiMobile, UWorld, and Claude because no single app does what she needs. Built for one user. If it grows from there, that's a bonus.

**Codename:** `meadow` (placeholder — green/cream feel matches her vibe; Aleece picks the real name post-reveal)
**Repo:** create as `aleece-flashcards` or similar
**Author:** Mishal
**Reveal target:** within ~1–2 weekends. Build with conviction, demo over FaceTime via Expo Go on her phone, then iterate based on her reactions.
**Distribution:** TestFlight to Aleece's iPhone *after* the reveal and one feedback round.

---

## 0. Who this is for

**Aleece Green** — second-semester med student at **Ross University School of Medicine (RUSM)**. Just wrapped FFM1 (Foundations of Medicine 1) in late April 2026. **Already in Barbados** as of May 2026 working on Semester 1 / NBME-style prep. This isn't a "before she leaves" build — she's there now, studying daily, on spotty internet.

### Her current study stack
- **Anki** — daily, structured into morning + evening blocks ("Anki · Morning · Due cards before session, 15 min" and "Anki · Evening · Add cards from today's AK + objectives, 20 min"). Plus weekend "Anki catch-up" blocks. Almost certainly **AnkiMobile** ($25 paid iOS app). She loads `.apkg` decks via AnkiMobile's link/import flow from her MacBook or iPhone and then studies fully offline.
- **UWorld** — Q-bank, 30–40 questions/evening, mixed and interleaved. Separate app, not our concern.
- **Boards & Beyond, Pathoma, Sketchy** — content review (videos), not our concern.
- **First Aid** — reference book.
- **Claude** — used heavily for: NBME-style MCQ generation from her course material, weak-spot diagnosis ("what do you remember are my weak spots from FFM1 module A"), study plan building, concept explanations. The MCQs Claude generates are reviewed once and then vanish into chat history — no path to spaced repetition.

### Her actual workflow we're solving for
1. Imported `.apkg` deck (via AnkiMobile link/import) → reviewed daily, offline (we replicate this loop)
2. New class content ("today's AK") → handwritten/typed notes → retypes into Anki cards in evening 20-min "Add cards" block (we shortcut this with a fast in-app card creator)
3. Custom NBME MCQs from Claude → reviewed once in browser, never spaced (we capture these via `.meadow` file download → "Open in meadow" → unified review queue; paste textarea as fallback for non-file sources)
4. Wrong-answer review → her stated practice is "keeping a wrong-answer log that captures the reasoning gap behind each miss, and revisit those concepts 2-3 days later" — currently has no system for it (we surface "Cards you keep missing" softly)

### Why she's on AnkiMobile despite its limits
She told Mishal directly: she paid $25 for AnkiMobile and "if there was something better for me I would use it but everything is either paid for themes and stuff and not that good." She isn't using AnkiMobile because she loves it — she's using it because **no offline NBME-style spaced-repetition app exists**. That gap is the gift.

### Aesthetic and personal touches (real, from her past projects)
- **Green and cream** — explicitly requested for a Ross University timeline she made
- **"Whimsical, earthy"** — her own words
- **Interactive elements with checkboxes** — she loves these
- **Philippians 4:13** — used in guides she made for her sisters; faith-centered framing without being aggressive
- Brief and direct text, not flowery
- Cute personality in copy, not corporate

### Devices
- **iPhone — primary, daily.** Build for this first.
- **MacBook Air — rare.** PWA fallback nice-to-have via Expo Web. Don't sink time into it.
- **iPad — very rare.** Skip iPad layouts entirely for v1.

### Constraints from Barbados
- **Internet may be spotty.** Reinforces offline-first; no sync, no login, no cloud.
- **Storage management matters.** Imported decks can be large (~500MB with media). Handle large imports without choking.
- **Backup/restore must work.** If her phone breaks abroad she shouldn't lose her review history. Ship JSON + media export to Files.app/iCloud Drive in v1.

---

## 1. Why this exists

Three real gaps in her current loop, each addressed by this app:

**Gap 1: NBME-style MCQs have nowhere to go.** She generates clinical vignettes in Claude, reviews them once in chat or as a one-off React artifact, then they vanish. UWorld doesn't accept her own questions. AnkiMobile technically can hold them but lacks NBME-style study UX (no clean stem typography, no mark-for-review, no end-of-session summary of marked + missed). **No app puts NBME-style MCQs into a spaced-repetition queue alongside her Anki cards.** That is the thing that doesn't exist anywhere offline. That is the core value.

**Gap 2: Card creation is daily friction.** She spends 20 minutes every evening typing cards from class content into Anki. The UX tax compounds across a semester. We make this fast — keyboard-first, last-deck auto-fill, save in under 5 seconds.

**Gap 3: Wrong-answer practice has no system.** Her stated method is to log misses and revisit 2–3 days later. AnkiMobile has Leeches but no surfacing on a "cards you keep missing" view. We bake this in.

The app solves all three by:
1. Treating **basic, cloze, and MCQ** as first-class card types feeding **one unified FSRS review queue**
2. Giving each card type a **native study experience**: classic flip for basic, hidden-text reveal for cloze, **NBME-style stem + options + mark-for-review** for MCQ
3. Importing her existing `.apkg` decks so she doesn't lose anything
4. Killing the retype step with a `.meadow` file import flow (matches her existing Anki download-and-import muscle memory) plus a fast manual creator and a paste textarea fallback
5. Wrapping all of it in a calm, personal home screen — verse, lavender plant, Meadow theme — so the daily ritual feels like hers, not like another study tool

---

## 2. Stack

**Framework:** Expo (React Native), SDK latest stable
**Language:** TypeScript, strict
**Why Expo:** Mishal develops on Windows. Expo + EAS Build compiles iOS in the cloud, ships to TestFlight via `npx testflight`. Zero Mac needed. Apple Developer account already in hand.
**Storage:** SQLite via `expo-sqlite` + Drizzle ORM (typed migrations, easy queries)
**State:** Zustand for UI state, Drizzle for persistent state
**Animation:** `react-native-reanimated` v3 + `react-native-gesture-handler` (card flips, swipes, spring physics)
**Styling:** `nativewind` (Tailwind for RN) + a small theme system on top
**Navigation:** `expo-router` (file-based, similar to Next.js)
**Icons:** `lucide-react-native`
**STT (Phase 2):** `whisper.rn` — on-device Whisper via whisper.cpp, runs offline
**Anki import (v1):** `expo-file-system` + `react-native-zip-archive` + SQLite to read `.apkg` files

**Avoid:**
- Realm, MMKV, WatermelonDB — overkill for one user
- Firebase, Supabase — no backend, full offline
- Custom native modules in v1 — stay in JS land for fast iteration

---

## 3. Dev environment (Windows)

```powershell
# One-time setup
winget install OpenJS.NodeJS.LTS
winget install Git.Git
npm install -g eas-cli expo-cli

# Project init
npx create-expo-app@latest meadow --template blank-typescript
cd meadow
npx expo install expo-router expo-sqlite expo-file-system expo-haptics expo-linear-gradient expo-blur
npm install drizzle-orm zustand nativewind react-native-reanimated react-native-gesture-handler lucide-react-native zod date-fns ts-fsrs
npm install -D drizzle-kit

# Run dev server (use Expo Go on her phone for the reveal demo)
npx expo start

# When ready for TestFlight (post-reveal, post-feedback):
eas login
npx testflight
```

For the reveal demo, **Expo Go on Aleece's iPhone over FaceTime/in-person is enough** — TestFlight is for after she's seen it, given feedback, and approved the v1 to actually live on her phone.

---

## 4. Data model

```typescript
// db/schema.ts

export const decks = sqliteTable('decks', {
  id: text('id').primaryKey(),                // uuid
  name: text('name').notNull(),
  description: text('description'),
  color: text('color').notNull(),             // hex, used for tag pill
  emoji: text('emoji'),                       // optional, e.g. 🧬
  parentId: text('parent_id'),                // for nested decks (.apkg has these)
  ankiDeckId: integer('anki_deck_id'),        // original Anki ID if imported
  nbmeTimerSeconds: integer('nbme_timer_seconds'), // optional per-deck NBME timer (null = off)
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const cards = sqliteTable('cards', {
  id: text('id').primaryKey(),
  deckId: text('deck_id').notNull().references(() => decks.id, { onDelete: 'cascade' }),

  // Three card types — all first-class
  type: text('type', { enum: ['basic', 'cloze', 'mcq'] }).notNull(),

  // Basic card fields
  front: text('front'),                       // markdown/html
  back: text('back'),                         // markdown/html

  // Cloze card fields (AnKing format)
  clozeText: text('cloze_text'),              // full text with all markers
  clozeIndex: integer('cloze_index'),         // which c1/c2/c3 to hide for this card
  clozeExtra: text('cloze_extra'),            // explanation shown after reveal

  // MCQ fields
  stem: text('stem'),                         // the clinical vignette
  options: text('options', { mode: 'json' }).$type<string[]>(),
  correctIndex: integer('correct_index'),
  hint: text('hint'),                         // shown before answer reveal
  explanation: text('explanation'),

  // NBME-style state (v1)
  markedForReview: integer('marked_for_review', { mode: 'boolean' }).default(false),

  // Shared
  topic: text('topic'),                       // free text tag
  tags: text('tags', { mode: 'json' }).$type<string[]>(),
  source: text('source'),                     // "AnKing v12", "Pasted from Claude · 2026-05-08", etc.
  ankiNoteId: integer('anki_note_id'),

  // FSRS state (per card)
  due: integer('due').notNull(),
  stability: real('stability').notNull(),
  difficulty: real('difficulty').notNull(),
  elapsedDays: real('elapsed_days').notNull(),
  scheduledDays: real('scheduled_days').notNull(),
  reps: integer('reps').notNull(),
  lapses: integer('lapses').notNull(),
  state: integer('state').notNull(),          // 0=new, 1=learning, 2=review, 3=relearning
  lastReview: integer('last_review'),

  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const reviews = sqliteTable('reviews', {
  id: text('id').primaryKey(),
  cardId: text('card_id').notNull().references(() => cards.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(),        // 1=again, 2=hard, 3=good, 4=easy
  reviewedAt: integer('reviewed_at').notNull(),
  duration: integer('duration'),              // ms

  // NBME-style fields
  timedSeconds: integer('timed_seconds'),     // if timer was on for this MCQ
  selectedIndex: integer('selected_index'),   // for MCQs, which option she picked
  wasMarked: integer('was_marked', { mode: 'boolean' }).default(false),

  // "Why I missed it" — data model in v1, UI ships v1.5
  missReason: text('miss_reason', { enum: ['didnt_know', 'misread', 'second_guessed'] }),

  // Phase 2 STT
  spokenAnswer: text('spoken_answer'),
  matchScore: real('match_score'),
});

// Media files extracted from .apkg imports — stored on disk, indexed here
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
```

Cards reference media by Anki filename (e.g. `<img src="paste-12345.jpg">`). At render time, we look up the filename in `media`, get `localPath`, and render. This keeps imports idempotent — re-importing doesn't duplicate media.

---

## 5. FSRS implementation

Use the npm package `ts-fsrs` (port of the Free Spaced Repetition Scheduler, the same algorithm modern Anki uses). Don't roll your own.

```typescript
import { fsrs, generatorParameters, Rating } from 'ts-fsrs';

const f = fsrs(generatorParameters({ enable_fuzz: true }));
const schedulingCards = f.repeat(card, new Date());
// schedulingCards[Rating.Again], [Rating.Hard], [Rating.Good], [Rating.Easy]
```

When the user rates a card:
1. Pass current card state + rating to fsrs
2. Get back updated `due`, `stability`, `difficulty`, `state`
3. Write to `cards` table
4. Append a row to `reviews` table

**Default parameters are fine for v1.** Don't expose tuning. Maybe in v3 build a "your retention curve" view since she'll geek out on that.

---

## 6. v1 scope (the gift)

**Build with conviction.** No "validate at demo" placeholders. We make the calls; she shapes v1.5 from her reactions to a real, polished thing.

### Core flow

- **Home screen** — calm layout. Header with settings gear (top-left, neutral) and a sage-filled `+` icon (top-right, the Add Card daily action). Full verse strip below the header (Philippians 4:13 weighted, on by default). **Decks list as the dominant content** — tap a row to study just that deck (Anki-style filtered session). **Bottom Garden Card** with the lavender plant (5 growth stages, dormant on misses, never dies), today's count ("47 due · ~25 min"), gentle catch-up signal ("12 from yesterday"), and a single **Start** button that studies everything due across all decks (the unified-queue feature).
- **Deck screen** — list of cards in the deck, "Study" button at top, card-count breakdown by type, **"Cards you keep missing"** strip (3–5 cards lapsed 3+ times, soft framing, never called "weak" or "stuck").
- **Study screen** — one card at a time, with proper UX for all three card types (see below).
- **Add card** — primary CTA on home. Segmented control (Basic / Cloze / MCQ), keyboard-first form, last-used deck auto-fills, tap-and-hold-to-save with haptic. Target: type-and-save in under 5 seconds.
- **Add deck** — bottom sheet: name, color, emoji.
- **Settings** — theme picker (Meadow / Midnight), font picker, name, verse on/off, NBME timer per-deck, about, export/import backup.

### Study screen UX, per card type

**Basic card:**
- Front shown, "Tap to reveal" hint
- Tap reveals back with smooth flip animation (Reanimated `withSpring`, ~400ms, slight overshoot)
- Standard post-answer panel + rating buttons (see Shared section below)

**Cloze card** (AnKing format `{{c1::hidden text::optional hint}}`):
- Card shows full text with the relevant cloze replaced by a sage-tinted placeholder pill: `[ ... ]` if no hint, `[hint]` if provided
- Other clozes in the same text are revealed (so context is preserved)
- Tap to reveal hidden text — slides in with a soft sage highlight that fades over ~600ms
- Extra field shown under the cloze on reveal in the same amber-cream panel style as the MCQ explanation
- Standard post-answer rating buttons (see Shared section below)

**MCQ card — NBME-style (v1):**
- **Stem** rendered in clean readable serif (New York), 15px, line-height 1.65. Long vignettes need this.
- **Bold rendering** — stems are stored as markdown; `**bold**` renders bold for key clinical findings (e.g. *rust-colored sputum*, *gram-positive cocci in pairs and chains*). Author-controlled — Claude-generated cards bold pertinent positives, exam-practice decks stay plain, .apkg imports keep their existing formatting.
- **Question line** ("Which of the following...") is offset on its own line, bumped to 600 weight + slightly larger size — acts as a visual full-stop after the case.
- **Options** rendered as full-width chip cards: a sage circle letter chip (A–E) on the left and option text on the right. Generous padding for thumb-friendly tap targets. Latin binomials in italics (medical convention).
- **Header bar:** "12 / 47" progress pill (left), optional sage timer pill (only renders when the deck has a timer enabled, invisible by default), tan flag icon (right) for mark-for-review.
- **Mark-for-review flag** persists across the session; flagged cards reappear in the end-of-session review.
- **Hint button** — small pill below the stem, only renders if the card has a hint set.
- **Tap an option** → picked option fills with state color (correct = sage `#7A9A7E`, wrong = coral `#C97266`). The correct option always highlights regardless (so she sees the answer even if she got it right).
- **After answering:** explanation expands below the options as a sage-accented card. Rating buttons appear: Again / Hard / Good / Easy with FSRS interval previews ("Good · 4d").
- **Self-rating, not just right/wrong** — she might guess correctly but want to mark Hard.
- **End-of-session summary** — review all marked + missed cards before exiting (the NBME-style review flow).

**Shared post-answer pattern (all card types):**
- **Explanation panel** (when present) — warm amber-cream card (`#F4EBD3`), no border accent, italic serif `— Explanation` label, body in serif. Markdown-rendered so `**bold**` and `*italic*` carry through. The same panel style is reused for the cloze Extra field.
- **Rating buttons** — four filled pills, color-graded warm → cool → vivid sage:
  - **Again** — warm tan: bg `#F2D9CF`, text `#8C4536` (intentionally not coral, since coral is reserved for "wrong-answer" highlighting on MCQ options)
  - **Hard** — amber: bg `#F2E0BE`, text `#876530`
  - **Good** — muted sage: bg `#D9E4D8`, text `#466349`
  - **Easy** — solid sage: bg `#7A9A7E`, text `#FAF7F0`
- Each button shows label + FSRS interval below (`Good` over `4d`). Sticky to the bottom of the screen above a thin top divider.
- **Wrong/correct option states** (MCQ only) — picked-wrong fills coral `#C97266`, correct fills sage `#7A9A7E` regardless. Other options dim to 50% opacity.

### Import paths (all v1)

All file imports route through the same **import preview screen**: source line at the top, deck pill, per-card checkboxes (all checked by default), Cancel / Import CTA at the bottom.

**Default for any import: create a new deck**, named from the file's `deck.name` field (or `Imported · {date}` fallback). Tap the pill to rename. A small "or add to an existing deck" link below the pill lets her merge into an existing deck instead — but new-deck is the default since she's almost always importing a new topic.

- **Path A: Manual** — fast Add Card form (above)
- **Path B: `.meadow` file from Claude** — primary import path. Section 8.
- **Path C: `.apkg` file** — Anki community decks (AnKing, etc.). Section 9.
- **Path D: Paste textarea** — universal fallback for any text format. Same parsers as before, same preview screen.

### Backup/export (v1)

She's in Barbados. If her phone dies there, she shouldn't lose months of review history.

- **Export:** "Backup to Files" button in settings → writes a `.meadowpack` (just a `.zip`) containing all decks, cards, review history (JSON) + media folder, into the Files app. iCloud Drive picks it up automatically.
- **Import:** Open a `.meadowpack` from Files → restore everything.

### Themes (v1)

Two only. More post-reveal once we know what she gravitates to.

1. **Meadow** ⭐ default — soft cream bg (`#FAF7F0`), sage green accent (`#7A9A7E`), warm brown text, New York serif, 16pt radius. Whimsical and earthy.
2. **Midnight** — true dark, electric purple accent, Space Grotesk, 12pt radius. Late-night cram.

### Cuts from v1

- STT grading (Phase 2)
- Voice-only review mode (no evidence she wants this)
- Sync, accounts, login (never)
- Image occlusion type (.apkg image-occlusion cards import as basic with images for v1 — proper support in v2 if she asks)
- Streak heatmap calendar (v2)
- Stats / retention curve screen (v2)
- Topic weak-spot pill on home screen (v1.5 — keep home calm)
- "Why I missed it" reason chips after Again (data model in v1, UI ships v1.5)
- Share-sheet card capture (v1.5)
- Themes 3–5 (post-reveal)
- Mac/iPad layouts

---

## 7. UI / theming system

### Theme structure

```typescript
type Theme = {
  id: string;
  name: string;             // "Meadow", "Midnight"
  bg: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  success: string;
  error: string;
  fontFamily: 'system' | 'serif' | 'grotesk';
  cornerRadius: number;
};
```

### Themes to ship in v1

1. **Meadow** ⭐ default — `#FAF7F0` bg, `#7A9A7E` accent, warm brown text, New York serif, 16pt radius
2. **Midnight** — true dark, electric purple accent, Space Grotesk, 12pt radius

That's it for v1. Three more themes (Linen, Lavender, Paper) are scaffolded post-reveal once we know which direction she wants. The theme system itself is built to make adding themes a one-file change.

### Fonts

Three families:
- `system` — System default (San Francisco on iOS)
- `serif` — `New York` (built-in iOS) — used by Meadow default
- `grotesk` — `Space Grotesk` via `expo-font` — used by Midnight

### Cute touches in v1 (the gift wrapping)

- **Lavender plant in home header** — small SVG with 5 growth stages. Watered (= studied) today: vibrant. Missed yesterday: a leaf falls (animation). Misses 3+ days: dormant, no death. Hardy/forgiving symbolism for med school.
- **Verse of the day strip** — top of home screen, tiny serif text. Default rotation: **Philippians 4:13** (weighted highest), Jeremiah 29:11, Psalm 46:5, Isaiah 40:31, Proverbs 3:5–6. **On by default.** Toggleable in settings.
- **Photo background** — `expo-image-picker`, save URI to settings, render at very low opacity (~0.08) blurred behind home screen. ~30 lines of code, massive personal touch. v1.
- **Haptic personality** — different `expo-haptics` patterns per rating: Again = `notificationError`, Hard = `impactMedium`, Good = `impactLight`, Easy = `notificationSuccess`. Subtle but makes the app feel alive.
- **Card flip animation** — Reanimated `withSpring`, ~400ms, slight overshoot. Take time to make this feel right; it's the most-touched interaction.
- **Empty states with personality** — "No cards due. Go drink water." or "Inbox zero, scholar."

### Cut from v1

- Sound effects (v1.5, off by default)
- Light/dark toggle (just respect system + theme choice)
- Custom accent picker (themes already cover this)
- Widget on home screen (v3 if ever)

---

## 8. `.meadow` file import (the killer feature)

She generates NBME-style quizzes in Claude. Today they vanish into chat history. With meadow she gets a **download `.meadow` file** button in Claude-generated artifacts; tap download → tap "Open in meadow" in the iOS share sheet → import preview opens → tap Save. Her custom MCQs flow into the unified review queue.

This matches her existing mental model exactly — she already does the same thing today with `.apkg` files and AnkiMobile. Same number of taps, same flow, just a different file extension and a much better app on the other side.

The Claude side that generates `.meadow` files is **post-v1** (Phase 3 — focused side project after the reveal lands). For v1 the meadow side ships:
- iOS file-handler registration so "Open in meadow" appears in the share sheet
- A `.meadow` JSON parser
- The shared import preview screen (Section 6)
- Paste textarea fallback for plain text from anywhere

### `.meadow` file format

```json
{
  "version": 1,
  "deck": {
    "name": "Glycolysis MCQs",
    "emoji": "🧬",
    "color": "#7A9A7E"
  },
  "cards": [
    {
      "type": "mcq",
      "stem": "A 28-y/o woman presents with **rust-colored sputum**...",
      "options": ["H. influenzae", "K. pneumoniae", "M. pneumoniae", "S. pneumoniae", "S. aureus"],
      "correctIndex": 3,
      "hint": "Lancet-shaped GPC in pairs",
      "explanation": "S. pneumoniae is the most common cause of CAP...",
      "tags": ["biochem", "pulmonology"]
    },
    {
      "type": "basic",
      "front": "What is the rate-limiting enzyme of glycolysis?",
      "back": "Phosphofructokinase-1 (PFK-1)"
    },
    {
      "type": "cloze",
      "clozeText": "Glycolysis converts {{c1::glucose}} into {{c2::pyruvate}}.",
      "clozeExtra": "Pyruvate then enters the mitochondrial matrix..."
    }
  ]
}
```

The schema is intentionally close to our internal `cards` table (Section 4) so the parser is thin: validate with zod, decode, batch-insert. Markdown in stems/fronts/backs renders the same as in any meadow card (bold, italic, etc).

### iOS file-handler registration

Configure in Expo `app.json` so iOS knows meadow handles `.meadow` files:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "CFBundleDocumentTypes": [{
          "CFBundleTypeName": "Meadow Card Pack",
          "LSItemContentTypes": ["com.mishal.meadow.deck"],
          "CFBundleTypeRole": "Editor"
        }],
        "UTExportedTypeDeclarations": [{
          "UTTypeIdentifier": "com.mishal.meadow.deck",
          "UTTypeConformsTo": ["public.json"],
          "UTTypeDescription": "Meadow card pack",
          "UTTypeTagSpecification": {
            "public.filename-extension": ["meadow"],
            "public.mime-type": ["application/json"]
          }
        }]
      }
    }
  }
}
```

After this is wired, tapping a `.meadow` file in Files / Mail / Safari shows "Open in meadow" in the share sheet. App handles the file via `expo-linking` event.

### Paste textarea fallback

For text Aleece grabs from anywhere that isn't a `.meadow` file (a non-Claude AI, a textbook, an old chat). Big paste textarea on the import screen. "Detect cards" button parses, opens the same preview. Parser tries a stack:

1. **JSON quiz format** — Claude's React quiz pattern: `{ id, topic, stem, opts/options, ans/correct, hint, exp/explanation }`
2. **Markdown Q/A blocks** — `Q: ... A: ...` or `**Question:** ... **Answer:** ...`
3. **Numbered MCQ format:**
   ```
   1. Stem text...
   A) option
   B) option
   Answer: B
   Explanation: ...
   ```
4. **Plain front/back lines** — `front | back` or `front :: back`

All paths land on the same preview screen. Default to new deck.

---

## 9. Anki .apkg import (the migration path)

She loads `.apkg` files into AnkiMobile via its link/import flow. We support the same files so switching to meadow doesn't mean losing her decks.

### .apkg format

A `.apkg` file is a ZIP containing:
- `collection.anki21` (modern) or `collection.anki2` (old) — a SQLite database
- `media` — a JSON manifest mapping numeric IDs to original filenames
- `0`, `1`, `2`, ... — the actual media files (numbered, no extension)

### Pipeline

1. **Pick file** — `expo-document-picker` with `type: ['application/zip', '*/*']` (Apple sometimes assigns weird MIME types to .apkg)
2. **Unzip** to a temp dir — `react-native-zip-archive`
3. **Open SQLite** — `expo-sqlite` can open arbitrary SQLite files via `openDatabaseAsync(path)`
4. **Parse:**
   - Read `col` table → `decks` is a JSON blob mapping deck IDs to `{name, ...}`. Names use `::` for nesting (e.g. `Step 1::Biochem::Glycolysis`). Map to our nested deck structure.
   - Read `col.models` JSON → defines note types and card templates
   - Read `notes` table → fields are `\x1f`-separated string per row
   - Read `cards` table → maps notes to card instances (cloze notes produce multiple cards)
5. **Render templates** — Anki uses Mustache-like `{{Field}}` substitutions. For v1 support common cases: `{{Front}}`, `{{Back}}`, `{{cloze:Text}}`, `{{Extra}}`, plus `<img>` passthrough. Skip JS-based templates and complex conditionals.
6. **Detect card type** per note:
   - Model name or template uses `{{cloze:...}}` → cloze
   - Fields include "Choices"/"Options" or 4+ option-shaped fields → MCQ
   - Otherwise → basic
7. **Import media** — read `media` JSON manifest, copy each numbered file to our app's `expo-file-system` documents dir with the original filename, write a row to our `media` table
8. **Insert notes/cards** in batches of 500 with a transaction (otherwise it's slow on 30k cards)
9. **Initialize FSRS state** for each new card — `state: 0` (new), `due: now`. Don't try to preserve Anki's own scheduling history in v1 (FSRS-from-SM2 migration is a v1.5 concern).

### UX

- Settings → "Import Anki deck"
- File picker → user picks .apkg
- **Progress UI** — "Unzipping...", "Reading 28,432 cards...", "Copying 1,847 images...", "Done!"
- **After import:** "Imported: 4 sub-decks, 28,432 cards, 1,847 media files. 28,432 ready to review." Then "Start studying" button.

### Implementation notes

- AnKing-style cards have **HTML in their fields**, not markdown. Render with `react-native-render-html` or a minimal HTML→RN mapper.
- Many cards have inline CSS. Strip it on import or wrap rendering in a sandbox.
- Audio files (`<audio>` or `[sound:foo.mp3]` markers) — small play icon, `expo-av`. Most cards don't have audio.
- **Cloze quirk** — Extra field appears *under* the cloze on reveal, not as front/back.

---

## 10. STT answer matching (Phase 2)

Spec it now so we don't paint ourselves into a corner.

### Pipeline (all on-device, all offline)

1. **Capture** — `expo-av` while user holds a mic button on the study screen
2. **Transcribe** — `whisper.rn` with `ggml-base.en` model (~140MB, downloaded on first use)
3. **Match** — extract key terms from card back/explanation, score coverage in transcript
4. **Display** — "you got 4/5 key concepts" + which were missed, then reveal the answer

### Key term extraction strategies, in order of preference

- **Pre-tagged at card creation** — most reliable
- **Heuristic** — capitalized terms, bolded markdown, numbers with units, quoted phrases
- **NLEmbedding semantic match** — Apple's built-in `NLEmbedding` for synonym matching ("PFK-1" ≈ "phosphofructokinase-1")

### What this is NOT

- Not "AI grading" — too expensive, online-required, overkill
- Not a replacement for self-rating — STT shows coverage, she still rates Again/Hard/Good/Easy

---

## 11. Future phases (DO NOT BUILD IN v1)

### v1.5 (the week or two after the reveal, based on her reactions)
- "Why I missed it" reason chips after Again (data model already in v1)
- 3-day revisit nudge for lapsed cards (matches her stated practice)
- Topic weak-spot surfacing on home screen ("Topics to revisit", soft framing)
- Streak tracking with the lavender plant becoming more responsive
- Sound pack (optional, off by default)
- Image occlusion as a proper card type
- Preserve Anki scheduling history on import (FSRS-from-SM2 migration)
- Themes 3–5 (Linen, Lavender, Paper or whatever she gravitates to)
- Share-sheet card capture from Safari/Notes

### Phase 2
- STT keyword matching (Section 10)
- Stats screen — retention curve, cards-per-day, weak-topic detector
- Heatmap calendar — GitHub-style review activity
- Optional NBME session mode (filtered MCQ-only sessions with timer + marked-review summary, in addition to per-card NBME UX)

### Phase 3 (the Claude skill)
A focused side project once v1 reveals well. Build a Claude artifact template / project preset that takes any quiz Claude generates and outputs a downloadable `.meadow` file conforming to the schema in Section 8. Aleece's UX:

- She asks Claude for "10 NBME questions on glycolysis"
- Claude responds with the questions in an artifact + a "Download `.meadow`" button
- She taps download → iOS share sheet → "Open in meadow" → preview → Save

All meadow-side handling already shipped in v1 — Phase 3 is purely Claude-side. The `.meadow` JSON schema is the contract.

### Phase 4 (only if she asks)
- MacBook Air web build via Expo Web
- Sync between devices (iCloud-based, no server)
- Shared decks ("teach-back to Mishal" feature)

---

## 12. File structure

```
meadow/
├── app/                          # expo-router pages
│   ├── _layout.tsx               # root layout, theme provider
│   ├── index.tsx                 # home — decks list + Garden Card (plant, verse, Start)
│   ├── deck/
│   │   ├── [id].tsx              # deck detail + "Cards you keep missing"
│   │   └── new.tsx
│   ├── card/
│   │   ├── new.tsx               # fast Add Card form
│   │   └── [id]/edit.tsx
│   ├── study/
│   │   └── [deckId].tsx          # study session (handles all 3 card types)
│   ├── import/
│   │   ├── index.tsx             # picker: paste vs apkg vs backup
│   │   ├── paste.tsx
│   │   ├── apkg.tsx
│   │   └── backup.tsx
│   └── settings/
│       ├── index.tsx
│       ├── themes.tsx
│       ├── backup.tsx
│       └── about.tsx
├── components/
│   ├── cards/
│   │   ├── BasicCard.tsx
│   │   ├── ClozeCard.tsx
│   │   ├── McqCard.tsx           # NBME-style: stem + options + mark + optional timer
│   │   ├── HtmlRenderer.tsx
│   │   └── RatingButtons.tsx
│   ├── home/
│   │   ├── DeckRow.tsx
│   │   ├── LavenderPlant.tsx
│   │   ├── VerseStrip.tsx
│   │   └── DueSummary.tsx        # "47 due · ~25 min" + overdue line
│   ├── study/
│   │   ├── MarkFlag.tsx
│   │   ├── NbmeTimer.tsx
│   │   └── EndOfSessionReview.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Pill.tsx
│       └── Sheet.tsx
├── db/
│   ├── schema.ts
│   ├── client.ts
│   └── queries.ts
├── lib/
│   ├── fsrs.ts
│   ├── theme.ts
│   ├── parsers/
│   │   ├── claudeJson.ts
│   │   ├── markdownQa.ts
│   │   ├── numberedMcq.ts
│   │   └── index.ts
│   ├── apkg/
│   │   ├── unzip.ts
│   │   ├── reader.ts
│   │   ├── templates.ts
│   │   ├── cloze.ts
│   │   └── importer.ts
│   ├── backup.ts
│   └── haptics.ts
├── hooks/
│   ├── useDecks.ts
│   ├── useStudySession.ts
│   ├── useNbmeTimer.ts
│   └── useTheme.ts
├── store/
│   └── settings.ts
└── assets/
    ├── fonts/
    └── plant/                    # SVG growth stages
```

---

## 13. Build sequence

Order matters. Each step a clean commit. Don't move on until the previous step actually runs.

1. **Project init** — Expo + TS + nativewind + reanimated. Verify `npx expo start` opens in Expo Go.
2. **DB layer** — schema.ts, Drizzle migrations, seed with one deck and a sampler set: 1 basic, 1 cloze, 2 MCQs.
3. **Theme system** — Meadow + Midnight, theme provider, useTheme hook, settings screen with preview.
4. **Home screen — calm layout** — header (settings gear + sage-filled `+`), verse strip with rotation, decks list (tappable rows), bottom Garden Card with plant placeholder + due summary + single Start button (unified-queue study).
5. **Add deck flow** — bottom sheet (name, color, emoji).
6. **Fast Add Card flow** — segmented control (Basic / Cloze / MCQ), conditional fields, last-deck auto-fill, save haptic. **Spend time here — this is a primary CTA, not a buried form.**
7. **HTML renderer** — minimal HTML→RN handling `<b>`, `<i>`, `<u>`, `<img>`, `<br>`, lists. Used by all card types and `.apkg` imports.
8. **Study screen — basic cards** — flip animation, rating buttons with FSRS preview.
9. **Study screen — cloze cards** — hidden text reveal, multi-cloze handling, Extra field.
10. **Study screen — MCQ NBME-style** — stem typography, A–E options, mark-for-review flag, optional countdown timer, hint, explanation reveal, rating. End-of-session marked + missed review.
11. **FSRS integration** — wire `ts-fsrs` to ratings, persist updated state and review log.
12. **"Cards you keep missing" deck strip** — soft surfacing on deck screen, lapses ≥ 3.
13. **Anki .apkg import** — file picker → unzip → SQLite parse → template render → media copy → batch insert. Test with a small `.apkg` first, then larger.
14. **File import (`.meadow`) + paste fallback** — register iOS file-handler for `.meadow`, JSON parser with zod validation, paste textarea with the parser stack as fallback, shared import preview screen with new-deck-default.
15. **Backup/restore** — `.meadowpack` export to Files.app, import from Files.app.
16. **Lavender plant** — SVG growth stages, watered/dormant logic.
17. **Polish pass** — haptics, empty states, photo bg, animation tuning, copy.
18. **Reveal demo** — Expo Go on her phone over FaceTime. Watch what she does. Note what she touches first, what she ignores, what makes her smile.
19. **Iterate based on her reactions** — quick wins from feedback before TestFlight.
20. **TestFlight build** — `npx testflight`, install on her phone permanently.

If running long, cut in this order: (a) photo bg, (b) backup/restore (she still has Anki as fallback until v1.5), (c) plant fancy animation (ship a static plant). Do NOT cut: NBME mode, fast Add Card, `.meadow` file import + paste fallback, `.apkg` import, calm home with single Start + `+` icon, verse strip, two themes.

---

## 14. Decisions

Resolved during brainstorm:

- **Reveal vs surprise:** ✅ Reveal model. Build with conviction → demo over FaceTime via Expo Go → iterate from her reactions → TestFlight.
- **Default theme:** ✅ Meadow.
- **Theme count for v1:** ✅ 2 (Meadow + Midnight). 3rd–5th post-reveal.
- **Verse default:** ✅ ON. Toggleable in settings.
- **Plant species:** ✅ Lavender stem with buds, in v1.
- **NBME mode shape:** ✅ Per-card (Option A). MCQ cards always study NBME-style; timer is per-deck setting.
- **iPhone-only:** ✅ Confirmed for v1. iPad skipped. Mac via PWA in Phase 4 if she asks.
- **`.meadow` file import:** ✅ v1 core feature. iOS file-handler + JSON parser. Claude side that generates the files is Phase 3.
- **Paste textarea fallback:** ✅ v1 universal fallback.
- **.apkg import:** ✅ v1 core. Migration path from AnkiMobile.
- **Import default = new deck:** ✅ Yes. Pre-fill name from file's `deck.name` (or `Imported · {date}` fallback). "or add to an existing deck" link below the pill for the merge case.
- **Card creation as primary CTA:** ✅ Yes. Sage-filled `+` icon top-right of the home screen (and reachable from the global header on other screens). Home Garden Card has a single **Start** button that studies all due cards across decks; tap any deck row to study just that deck (Anki-style).
- **Backup/restore:** ✅ v1. She's already in Barbados.

Still open:

- **App name:** ⭐ TBD — placeholder is `meadow`. Aleece picks the real name post-reveal.
- **Bundle ID:** ⭐ Mishal picks — `com.mishal.meadow` (personal) or `com.mmintelligence.meadow` (under MM Intelligence Apple Developer team).
- **Test deck:** ⭐ Get a copy of one of her current `.apkg` files (or use a public USMLE deck as stand-in) before starting Section 9 import work.

---

## 15. What "done" looks like for v1

Aleece can:
1. Open app → see her imported decks (with any nesting) and her custom decks
2. Tap **Start** on the home Garden Card → study basic, cloze, and **NBME-style MCQ** cards in one unified queue across all decks, with FSRS scheduling under the hood. Or tap any deck row to study just that deck (Anki-style filtered session).
3. Tap the **`+`** icon in the header (or use the same icon from any screen) to drop into the fast Add Card form and capture today's class material in under 5 seconds per card
4. Open a `.meadow` file from Claude (downloaded via "Open in meadow" share sheet), see the cards parsed in a preview, import them as a new deck named from the file — and watch those MCQs flow into the unified review queue. (Or merge into an existing deck via the link below the pill.) Paste textarea fallback works for any other text source.
5. Toggle on the per-deck NBME timer when she wants exam-pacing practice; mark questions for review; see marked + missed at end of session
6. See "Cards you keep missing" on the deck screen and revisit them
7. Pick between Meadow (default) and Midnight themes
8. Use it offline on spotty Barbados internet
9. Export a backup to Files / iCloud Drive

That's it. Everything else is gravy. Resist the urge to build sync, accounts, or sharing.

---

## Appendix: useful references

- ts-fsrs: https://github.com/open-spaced-repetition/ts-fsrs
- whisper.rn: https://github.com/mybigday/whisper.rn
- Drizzle + Expo SQLite: https://orm.drizzle.team/docs/connect-expo-sqlite
- Expo TestFlight: `npx testflight` from project root
- Anki .apkg format: https://github.com/ankidroid/Anki-Android/wiki/Database-Structure
- Anki note/card schema reference: https://github.com/ankitects/anki/blob/main/docs/syncing.md
- react-native-zip-archive: https://github.com/mockingbot/react-native-zip-archive
- react-native-render-html: https://github.com/meliorence/react-native-render-html
