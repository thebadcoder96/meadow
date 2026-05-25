# App Store Prep — Design

**Date:** 2026-05-24
**Status:** Draft (awaiting user review)
**Goal:** Prepare Meadow for public App Store submission while it continues soak testing in TestFlight.

---

## 1. Context

- App in repo: `meadow` (Expo v54, React Native 0.81, expo-router, NativeWind, expo-sqlite, FSRS)
- Bundle ID: `com.mishal.meadow` (locked — already in TestFlight)
- Current version: 0.2.0
- 3–4 TestFlight builds shipped; Aleece using public TestFlight invite link
- No analytics, tracking, accounts, or external network use (verified — no Sentry/PostHog/Firebase/Amplitude in `app/`, `components/`, `lib/`, `hooks/`, `store/`, `db/`)

This document covers everything needed to move from TestFlight-only → public App Store listing. The TestFlight public link stays live throughout — App Store submission happens in parallel, on a 1–2 week soak window.

---

## 2. Locked Decisions

| Field | Value |
|---|---|
| App Store display name | **Meadow Study** |
| Subtitle (30 char max) | **Gentle flashcard study** (22) |
| Bundle ID | `com.mishal.meadow` (unchanged) |
| Primary category | Education |
| Secondary category | Productivity |
| Price | Free |
| Age rating | 4+ |
| Sign-in required | No |
| App Privacy nutrition label | **Data Not Collected** |
| Encryption export | Already declared `usesNonExemptEncryption: false` |
| Privacy/Support hosting | Vercel-hosted Next.js site at `meadow-study.vercel.app` (separate from MMI — this is a personal/gift app under Mishal's personal Apple Developer account). Custom domain can be added later (e.g., `meadowstudy.app`) without re-reviewing the App Store listing. |
| Support email | `mishalpalakuniyil@gmail.com` |
| Scripture attribution | **Berean Standard Bible (public domain)** — see §4 |
| Sample deck | Seeded only on truly empty installs; behaves like a normal deletable deck |
| Release type | Manual release after approval |
| Territories | All (default) |

---

## 3. Code Changes Required

These all happen in the meadow-beece repo before the App Store binary build.

### 3.1 `app/settings/index.tsx`
- **Line 222** — change `placeholder="Aleece"` → `placeholder="Your name"` (generic, neutral for App Store review)
- **Line 273** — replace hardcoded `meadow v0.1.0` with `Meadow Study v{Constants.expoConfig?.version ?? '0.2.0'}` via `expo-constants`
- **Line 274** — keep "Built with love by Mishal." (personal but not Aleece-specific, fine for public listing)
- **About section** — add three new rows:
  - `Privacy Policy` → opens `https://meadow-study.vercel.app/privacy` in browser via `Linking.openURL`
  - `Support` → opens `https://meadow-study.vercel.app/support`
  - Attribution line: `Scripture: Berean Standard Bible, public domain` (small text, no link)

### 3.1a `app/index.tsx` — stale dev copy fix
- **Line 151** — empty-state button label currently reads `Import from Claude`. This is leftover dev copy that doesn't make sense to users. Change to `Import a deck`.

### 3.2 `lib/verses.ts`
- Swap all 15 verse strings to BSB phrasing (see §4 for full mapping)
- Study notes (3 entries with `kind: 'note'`) stay as-is

### 3.3 First-launch sample deck
- Add seed logic that runs on app start when `decks` table is empty
- Sample deck: 5 cards, neutral non-personal content (suggest "Sample: Meadow Basics" — covers how to rate cards, what cloze is, etc.)
- Deck is a normal deck — user can delete it, rename it, move it
- Seed runs at most once (guarded by an "initial_seed_done" setting in `db/settingsStore.ts`)

### 3.4 Metadata bumps
- `app.json`: `name` stays `meadow`, `version` → `1.0.0` (App Store launch)
- `package.json`: `version` → `1.0.0`
- `eas.json`: no changes needed

---

## 4. Scripture Translation Swap

**Translation choice: Berean Standard Bible (BSB).** Public domain (released 2022), modern English, uses "the LORD" (avoids WEB's "Yahweh" stylistic clash). Source: berean.bible.

| Ref | Current text | BSB-aligned replacement |
|---|---|---|
| Philippians 4:13 | I can do all things through Christ who strengthens me. | I can do all things through Christ who gives me strength. |
| Philippians 4:6–7 | Do not be anxious about anything. | Be anxious for nothing. |
| Matthew 6:34 | Do not worry about tomorrow. | Do not worry about tomorrow. *(matches BSB closely)* |
| Joshua 1:9 | Be strong and courageous. | Be strong and courageous. *(matches)* |
| Isaiah 40:31 | Those who hope in the Lord will renew their strength. | Those who wait upon the LORD will renew their strength. |
| Galatians 6:9 | Let us not grow weary of doing good. | Let us not grow weary in well-doing. |
| Proverbs 3:5–6 | Trust in the Lord with all your heart. | Trust in the LORD with all your heart. |
| Jeremiah 29:11 | For I know the plans I have for you. | For I know the plans I have for you. *(matches)* |
| Psalm 46:5 | God is within her, she will not fall. | God is within her; she will not be moved. |
| 1 Peter 5:7 | Cast all your anxiety on Him because He cares for you. | Cast all your anxiety on Him, because He cares for you. *(matches)* |
| 2 Timothy 1:7 | God gave us a spirit not of fear, but of power and love. | God has not given us a spirit of fear, but of power, love, and self-control. |
| Colossians 3:23 | Whatever you do, work at it with all your heart. | Whatever you do, work at it with all your heart. *(matches)* |
| James 1:5 | If any of you lacks wisdom, ask God. | If any of you lacks wisdom, he should ask God. |
| Psalm 121:2 | My help comes from the Lord. | My help comes from the LORD. |
| Lamentations 3:22–23 | His mercies are new every morning. | His mercies are new every morning. *(matches)* |

Many entries are already close to BSB; the changes are minor word-level swaps. With this in place, the Settings → About attribution line "Scripture: Berean Standard Bible, public domain" is accurate.

---

## 5. Web Property — Vercel

A small, standalone Next.js site deployed to Vercel at `meadow-study.vercel.app`. Kept separate from `mmintelligence.ai` because this is a personal app under Mishal's personal Apple Developer account, not an MMI product.

**Structure:** new repo `meadow-site` (or similar). Three routes:
- `/` — minimal landing page (one paragraph + a screenshot, optional)
- `/privacy` — privacy policy (text below)
- `/support` — support page (text below)

Stack: Next.js App Router, Tailwind, deploy via `vercel` CLI or GitHub auto-deploy. Static — no backend.

**Optional later:** point a real domain (e.g., `meadowstudy.app`, ~$15/yr) at the Vercel project. App Store Connect lets you update the Privacy/Support URLs after launch without re-review, so this can wait.

### 5.1 `/privacy`

Draft text:

> **Meadow Study — Privacy Policy**
> Last updated: [submission date]
>
> Meadow Study is a flashcard study app that runs entirely on your device. We respect your privacy and have designed the app to collect as little information as possible.
>
> **What we collect**
> Nothing. Meadow Study has no user accounts, no analytics, no crash reporting, no advertising identifiers, and no third-party trackers.
>
> **What stays on your device**
> Your decks, cards, study history, and settings are stored locally in the app's private storage. They never leave your device unless you explicitly export or share them.
>
> **Imported files**
> When you import an Anki, JSON, or Meadow deck file, the file is read on your device and the cards are stored locally. The file itself is not uploaded anywhere.
>
> **Network access**
> Meadow Study does not make outbound network requests in normal use.
>
> **Children**
> Meadow Study is rated 4+ and is safe for all ages. We do not knowingly collect any personal information from anyone, including children.
>
> **Changes to this policy**
> If we change anything, the updated policy will appear at this URL with a new "Last updated" date.
>
> **Contact**
> Questions about privacy: mishalpalakuniyil@gmail.com

### 5.2 `/support`

Draft text:

> **Meadow Study — Support**
>
> Thanks for using Meadow Study. Here's how to get help.
>
> **Getting started**
> 1. Open the app. Your decks appear on the home screen under the **Library** section.
> 2. To add a new deck, open **Settings → Import decks** and pick an Anki, JSON, or Meadow file. Or tap **New folder** on the home screen to organize what's already there.
> 3. From the home screen, tap a deck to start a study session.
>
> **Importing decks**
> Meadow Study supports:
> - `.apkg` files from Anki
> - `.json` files in the Meadow format
> - `.meadow` deck packs
> If an Anki file uses media (images/audio), media is skipped — only the card text is imported.
>
> **Study modes**
> Cards can be basic (front/back), cloze deletion, or multiple choice. Meadow Study uses the FSRS scheduling algorithm to decide when you should see each card next.
>
> **Common questions**
> - *Where is my data stored?* On your device only. Nothing is sent to a server.
> - *Can I sync between devices?* Sync and backup are not available yet.
> - *I lost a deck.* Decks are stored locally — uninstalling the app will delete them. There's no cloud backup.
>
> **Contact**
> Email: mishalpalakuniyil@gmail.com
> Response time: within a few days.

---

## 6. App Store Connect Metadata

### 6.1 Description (4000 char max)

Draft:

> Meadow Study is a calm flashcard app for people who want to learn without the noise.
>
> Import your Anki decks or build your own. Study at your own pace with the FSRS spaced-repetition algorithm — Meadow Study figures out when each card should come back, so you don't have to.
>
> **Features**
> • Basic cards, cloze deletion, and multiple choice
> • Import `.apkg` (Anki), `.json`, and `.meadow` deck files
> • Organize decks into folders
> • FSRS scheduling — modern spaced repetition that adapts to you
> • Daily verse and encouragement (optional, can be turned off)
> • Two themes — a gentle daylight palette and a soft dark mode
> • Your decks, cards, settings, and study history stay on your device — nothing is uploaded
> • No accounts, no tracking, no ads
>
> **What you won't find**
> No login. No subscription. No analytics. Your study data never leaves your phone.
>
> Meadow Study is designed for quiet, focused study sessions. Whether you're learning a language, preparing for an exam, or memorizing scripture, it tries to feel like a small green moment in your day.

### 6.2 Keywords (100 char comma-separated)

Draft: `flashcards,anki,study,spaced,repetition,fsrs,review,mcq,cloze,offline,calm,bible`

(90 chars. Comma-separated single words — Apple's keyword field auto-combines them into multi-word queries, so `spaced,repetition` matches "spaced repetition" searches but also expands match coverage.)

### 6.3 Promotional text (170 char, can be updated without re-review)

Draft: `Import Anki decks, study with FSRS, and keep everything on your device. Quiet, offline, and free.`

### 6.4 What's New (for v1.0.0 launch)

Draft: `Hello, App Store! Meadow Study launches with deck import, FSRS scheduling, basic/cloze/MCQ cards, folders, and a gentle daily verse. Built for calm, focused study.`

### 6.5 Review notes

Draft:

> Meadow Study is a fully offline flashcard app. No login or account is required.
>
> **To test the app:**
> 1. Open the app. A sample deck named "Sample: Meadow Basics" is pre-loaded.
> 2. Tap the deck on the home screen to start a study session.
> 3. Rate cards with the buttons at the bottom (Again / Hard / Good / Easy).
> 4. Return home to see updated review counts.
>
> **To test deck import:**
> 1. Open Settings → Import decks (or tap Import on the Library screen).
> 2. Pick any Anki `.apkg`, `.json`, or `.meadow` file from Files. Reviewer can use any small Anki deck downloaded from ankiweb.net for testing.
>
> **Privacy:** Meadow Study does not collect data. No analytics, no accounts, no third-party SDKs. Meadow Study does not upload your decks, cards, settings, or study history. (The only outbound network use is when the user explicitly taps a link in Settings to view the privacy policy or support page in a browser.)
>
> **File type association:** Meadow Study registers `.meadow` as a UTI for deck packs. Opening one from Files imports it.

---

## 7. Screenshots

**Device target:** 6.9" iPhone (iPhone 16 Pro Max) — 1320 × 2868 px. Apple scales this set down for older iPhones automatically.

**Set of 5, in order:**

1. **Home — Today and decks.** Today card, daily verse, 3 sample decks ("Sample: Meadow Basics", "Anatomy 101", "Biochem Terms" — neutral, non-personal). Botanical motif visible.
2. **Library — Folders + decks.** A folder open showing 2–3 decks, demonstrating organization.
3. **Study — MCQ mid-question.** A multiple-choice card with options visible, before reveal.
4. **Study — Basic/cloze with rating row.** Card revealed, FSRS buttons (Again/Hard/Good/Easy) visible at the bottom.
5. **Session complete.** Botanical completion screen with stats.

**Captions** (optional, overlaid in screenshot composer): kept short — `"Today, gently."` / `"Decks, organized."` / `"Multiple choice."` / `"FSRS-paced review."` / `"Done. Well done."`

Screenshots will be captured from a real device running a production build, with sample content typed in (not Aleece's personal decks).

---

## 8. Resolved Decisions

Previously open, now locked:

- **Support email:** `mishalpalakuniyil@gmail.com` (personal — appropriate for a personal/gift app)
- **Hosting:** Vercel-hosted Next.js site at `meadow-study.vercel.app`. Separate from MMI to keep personal/company concerns cleanly split. Custom domain optional, post-launch.

---

## 9. Submission Sequence

1. Apply code changes (§3) + write privacy/support pages (§5) — both can happen in parallel
2. Build new TestFlight version (v1.0.0-rc1) — Aleece keeps testing
3. Capture screenshots from production build (§7)
4. Fill out App Store Connect metadata (§6)
5. Complete App Privacy questionnaire ("Data Not Collected" — quick)
6. Submit for App Store review
7. On approval: hold for manual release until ready
8. Release

Soak window: at least 1 week of Aleece using v1.0.0-rc1 in TestFlight before submitting. Catch real-use bugs first.

---

## 10. Out of Scope

- Android Play Store submission (deferred)
- Web build for App Store (not applicable)
- iCloud sync, accounts, login (intentionally not added)
- Push notifications (would change privacy disclosures)
- Crash reporting / Sentry (would change privacy disclosures)
- In-app purchases / subscriptions (free app, no monetization)

These can come in a future version after a successful public launch.
