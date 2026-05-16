# Visual polish bundle — design spec

**Date:** 2026-05-16
**Status:** Approved (Aleece's post-folders feedback)

## Motivation

Folders shipped and the structure works, but several surfaces still feel "default iOS" rather than meadow. This bundle replaces those moments with on-brand alternatives, simplifies the import flow, and threads a recurring botanical motif through every card-shaped surface so the app's identity carries everywhere — not just the Today card.

The card-overflow fix from the last patch made cards always fill the available area; Aleece preferred the original "small card hugs short content, grows up to a cap, scrolls inside if longer" behavior — that's also restored here.

## Scope

**In:**

1. **Folder icon redesign** — solid manila-tab shape (no frame around it)
2. **Deck icon redesign** — stack of 3 overlapping cards (no frame), Lucide subject glyph on the top card
3. **Row action menu** — branded bottom sheet replaces the default-iOS sheet
4. **New folder presentation** — centered card overlay (fades over a dimmed library) replaces slide-up sheet
5. **Import flow** — full-screen branded takeover; two-state one-page (empty → file-selected); paste-JSON demoted to a small link; live deck-stack preview; sample cards collapsed by default; folder picker as a row
6. **Header import button** — added to folder/[id] screen (matches home)
7. **Branded alerts** — single reusable `ConfirmModal` component replaces all 7 `Alert.alert` calls
8. **Card layout** — dynamic height with maxHeight cap and internal scroll when content exceeds available space
9. **Corner-vine motifs** — small botanical accents (~18% opacity, slight rotation, bleeding past edge) on Today card, library cards, new folder modal, alerts, import preview
10. **Asset pipeline** — wire 10 new GPT-generated botanical PNGs into `BotanicalMotif` (existing motifs used as placeholders until new ones arrive)

**Out:**

- New animations beyond the existing fade/spring patterns
- Sound design
- Haptic redesign (existing patterns kept)

## Visual decisions (with rationale)

### Folder icon — solid manila tab

Drop the 42×42 rounded-square frame entirely. Render the folder as two stacked `<View>`s:
- **Tab**: small rectangle top-left, ~20×7px, rounded top corners, color = `darken(folderColor, 18%)`
- **Body**: ~42×31px, rounded corners (5px) with top-left at 2px, color = `folderColor`
- Drop-shadow filter for subtle depth: `0 1px 1px rgba(33,26,19,0.10)`

No SVG required. Color does the visual identity; matches her Notability reference.

### Deck icon — stack of 3 cards

Drop the frame. Render as 3 overlapping `<View>`s:
- **Back card (l1)**: 30×34px, opacity 0.55, rotated 6°, offset right
- **Middle card (l2)**: same size, opacity 0.8, rotated 3°
- **Front card (l3)**: full opacity, contains a small `<DeckIcon>` (Lucide, from existing `DECK_ICONS`) in cream/`theme.bg` color, centered

Folder (manila tab) and deck (card stack) have completely different silhouettes → recognizable from across the screen even at icon size.

### Row action menu — branded sheet

Replaces the current `RowActionMenu` modal. Same bottom-sheet pattern, restyled:
- Cream surface (`theme.bg`), border radius 22 top corners, soft drag handle
- **Eyebrow**: "Folder actions" or "Deck actions" (uppercase, letter-spaced, muted)
- **Preview row** at top: small folder/deck shape + name
- **Action items** as rounded pills with soft-tinted bg (`theme.surfaceElevated`), 12px padding
- Destructive items use `theme.errorSoft` bg + `theme.error` text

### New folder — centered card overlay

Replaces the slide-up sheet (`NewFolderSheet`) with a `CenteredOverlay`:
- Floats over a dimmed library (rgba(33,26,19,0.36) backdrop)
- **Cream card** (~18px margin from edges), border radius 22
- Fades in (no slide), tap-outside dismisses
- Contents unchanged: name + color swatches + Create/Cancel buttons (side-by-side, primary green)
- Corner vine top-left (subtle)

### Import — full-screen, two-state, one page

Replaces both the slide-up modal and the dual-section layout. Becomes a full-screen route with custom branded chrome.

**Header chrome:**
- Cream X button (34×34, surfaceElevated bg) on left
- Serif "Import" title centered
- 34px spacer right

**State 1 — empty:**
- Botanical illustration (~60px, e.g. `opening-tulip` or `sprig` placeholder) centered above hero
- Hero copy: "Import a deck." (28px serif)
- Sub: "Bring a Meadow file from Claude, or an Anki package."
- Primary CTA: green "Choose file" button (no "from Claude" suffix — just "Import")
- Tiny secondary link: "Paste JSON instead" (collapses entire current paste-JSON textarea behind one tap)

**State 2 — file selected:**
- Live **deck-stack preview** at top (60×56) — re-renders as user changes color/icon
- Deck name (serif, centered)
- Cards summary (small, muted, centered)
- **Form**: deck name input, folder picker row (`MoveToSheet` in select mode), icon picker grid, color swatches
- Primary CTA: "Import deck"
- **Collapsible** "Sample cards (N)" — collapsed by default, tap to expand
- Footer link: "Choose another file" (small, underlined, muted)

**Transition:** content swap with fade (no push, no slide).

### Folder screen header — add import button

`app/folder/[id].tsx` currently has only `+ New folder`. Add a top-right import button (same icon as home: `FileUp` in a green tile, `theme.accent`). Tapping passes `parentId` to the import route so the new deck lands in this folder by default.

### Branded alerts — `ConfirmModal` component

Single reusable component replaces all `Alert.alert` calls. API:

```ts
interface ConfirmModalProps {
  visible: boolean;
  title: string;
  body?: string;
  motif: BotanicalMotifKind;        // botanical to show in the circle
  circleTone: 'destructive' | 'warn' | 'sage';  // circle bg color
  buttons: {
    label: string;
    onPress: () => void;
    variant: 'cancel' | 'primary' | 'destructive';
  }[];
  layout?: 'side-by-side' | 'stacked';  // default: side-by-side; 'stacked' for heavy/irreversible
  onDismiss: () => void;
}
```

**Visual structure** (cream surface, same overlay pattern as New folder):
- Colored circle top-center (78×78, `rgba(red|amber|sage, 0.16)`)
- Botanical motif sits **over** the circle, rotated ~-8°
- Serif title (19px), sans body (12.5px muted)
- Buttons rendered side-by-side or stacked per `layout`
- Corner vine bottom-right (subtle)

**Mapping** (the 7 existing Alert.alert calls):

| Site | Title | Tone | Motif (placeholder → final) | Layout |
|---|---|---|---|---|
| `app/study/[deckId].tsx` Leave study | "Leave study session?" | destructive | `rosebud` → `leaving-petal` | side-by-side |
| `app/import/index.tsx` Could not read file | "Could not read file" | warn | `lavender` → `wilted-bell` | side-by-side (single OK) |
| `app/import/index.tsx` Import failed | "Import failed" | warn | `lavender` → `wilted-bell` | side-by-side (single OK) |
| `app/deck/new.tsx` Could not save | "Could not save deck" | warn | `forgetMeNot` → `wilted-bell` | side-by-side (single OK) |
| `app/card/new.tsx` Validation | "Could not save card" | warn | `forgetMeNot` → `wilted-bell` | side-by-side (single OK) |
| `app/card/new.tsx` Generic error | "Could not save card" | warn | `forgetMeNot` → `wilted-bell` | side-by-side (single OK) |
| `app/deck/[id].tsx` Delete deck | "Delete deck?" | destructive | `sprig` → `falling-leaves` | stacked |

### Card layout — dynamic with cap

Revert the previous fix. New behavior:
- `BasicCard` and `ClozeCard` size to their content (the inner View shrinks/grows with the markdown)
- Outer container has `maxHeight: <available area>` — measured via `onLayout` of the wrapping View
- When content height ≤ maxHeight: card displays at its natural height, centered vertically
- When content height > maxHeight: inner `ScrollView` activates and scrolls within the card
- Rating buttons never get occluded

Implementation: wrap the card's inner content in a `ScrollView` with `contentContainerStyle: { flexGrow: 1, justifyContent: 'center' }`, and the outer card View gets `maxHeight` derived from parent layout. The card itself has no `minHeight` so it shrinks to content.

### Corner-vine motifs everywhere

A small reusable `<CornerVine motif={…} placement="bottom-right" />` component. Renders absolutely-positioned `BotanicalMotif` in:
- bottom-right (default), or top-left for variety
- ~56-60px wide
- Opacity 0.16–0.22
- Rotated ~18°
- Slightly bleeding past the card edge (e.g. `right: -14, bottom: -10`)
- `pointerEvents: 'none'`

Parent card must have `overflow: 'hidden'` and a border-radius for clean clipping.

**Applied to:** Today card (already has rosebud at full size — keep that; corner vine is *additional* and smaller), library list cards, new folder overlay, all alerts, import preview state. Different motif per surface chosen at mount time from a curated pool — feels alive, not static.

### Random motif per session

On each open of a surface that uses a botanical accent (import empty state, library list card), pick the motif from a curated pool at component mount via `Math.random()`. Each appearance feels slightly different without changing the design.

Pools:
- **Import empty**: `opening-tulip`, `sprig`, `rosebud`, `lavender`, `lily`
- **Corner vines**: `corner-vine-a`, `corner-vine-b`, `corner-fern`, `vine`, `leafCluster`
- **Today card hero** (existing): logic in `getTodayState` continues to choose based on workload

## New assets to generate (parallel — GPT)

10 new PNGs, same vintage-engraving + soft-watercolor style as existing botanicals. Dropped into `/assets/`, wired into `BotanicalMotif.tsx` as new keys. Placeholders (`rosebud`, `sprig`, `lavender`, etc.) used until the new files land — swap is one line per motif.

1. `botanical-corner-vine-a.png`
2. `botanical-corner-vine-b.png`
3. `botanical-corner-fern.png`
4. `botanical-leaving-petal.png`
5. `botanical-closed-bud.png`
6. `botanical-wilted-bell.png`
7. `botanical-opening-tulip.png`
8. `botanical-fresh-sprig-green.png`
9. `botanical-import-greeting.png`
10. `botanical-falling-leaves.png`

## Files touched (preview — full task breakdown comes from writing-plans)

**New components:**
- `components/library/FolderShape.tsx` — solid manila-tab folder
- `components/library/DeckShape.tsx` — stack-of-cards
- `components/library/CornerVine.tsx` — bottom-right (or top-left) botanical accent
- `components/library/CenteredOverlay.tsx` — shared centered modal card surface
- `components/library/ConfirmModal.tsx` — replaces all Alert.alert calls
- `components/library/RowActionSheet.tsx` — replaces `RowActionMenu` (branded bottom sheet)
- `hooks/useRandomMotif.ts` — picks from a pool on mount

**Modified:**
- `components/home/FolderRow.tsx` — uses `FolderShape` instead of Lucide-in-a-frame
- `components/home/DeckRow.tsx` — uses `DeckShape` instead of Lucide-in-a-frame
- `components/home/GardenCard.tsx` — adds `CornerVine`, applies the same icon updates for the Today rows
- `components/home/LibraryList.tsx` — applies `CornerVine` to its container
- `components/cards/BasicCard.tsx` — restore dynamic-height + ScrollView
- `components/cards/ClozeCard.tsx` — same
- `components/library/NewFolderSheet.tsx` → rename to `NewFolderOverlay`, use `CenteredOverlay`
- `app/folder/new.tsx` — renders `NewFolderOverlay` instead of `NewFolderSheet`
- `app/folder/[id].tsx` — add import button to header
- `app/import/index.tsx` — full rewrite: full-screen, two-state, one page
- `app/_layout.tsx` — `import/index` and `folder/new` screen options change (no `presentation: 'modal'`, custom branding instead)
- `app/study/[deckId].tsx`, `app/import/index.tsx`, `app/deck/new.tsx`, `app/card/new.tsx`, `app/deck/[id].tsx` — replace `Alert.alert` with `ConfirmModal`

**Asset additions:**
- `assets/botanical-*.png` × 10 (GPT-generated, swapped in when ready)
- `components/home/BotanicalMotif.tsx` — add new motif keys + placeholder mapping

## Open questions (non-blocking)

- **Random motif on every focus vs. every mount?** Recommend mount-only (changes when she navigates away and back, not on every re-render).
- **Stack-of-cards rotation amount** — 7°/3°/0° feels gentle. Worth eyeballing in Expo Go and tuning.
- **Folder color → darker tab color** — derived in JS via HSL transform (lightness -18%). If we hit issues with some colors, fall back to a small hardcoded map of `color → darker shade`.

## Risk

Low–medium. Mostly visual swaps. The biggest risk is the import-screen rewrite (state machine for empty ↔ preview, plus full-screen route registration), but it's self-contained. Card-layout fix is a revert of recent code + ScrollView wrap.

## Test plan

- Type-check & jest after each task (current 54 tests must stay green)
- Manual Expo Go smoke after final task:
  - All 7 alert sites trigger the new `ConfirmModal` correctly
  - Folder shape + deck shape render in all 6 deck colors without muddiness
  - Long card content scrolls inside; short card centers
  - Import: empty state → tap "Choose file" → preview state → import; folder picker preselects when entered from inside a folder
  - New folder overlay centers, fades, tap-outside dismisses
  - Corner vines visible but subtle on Today/library/alerts; no clipping artifacts
