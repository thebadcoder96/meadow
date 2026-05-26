# Home Design Prototype Plan

## Goal

Prototype the agreed visual language on the home screen only before propagating it elsewhere.

## Scope

In scope:

- Add/apply Newsreader for home soul surfaces.
- Update design tokens for crisper cream, ink, sage, lavender, and sunflower.
- Move Today to the top of the home screen.
- Replace the current animated lavender mascot with a restrained botanical motif.
- Redesign deck rows without the left stripe.
- Make empty state warmer and more personal.

Out of scope for this slice:

- MCQ study screen redesign.
- Card creation redesign.
- Settings redesign.
- Import features.
- `.apkg` support.
- Broad copy rewrite across the app.

## Implementation Steps

1. Add typography roles to the theme so components can choose `display`, `serif`, and `system`.
2. Load Newsreader in the root layout.
3. Add a reusable home botanical component using flat colored line art.
4. Rewrite `GardenCard` into a top Today panel.
5. Rewrite `DeckRow` to use quiet icon/tint treatment instead of a color stripe.
6. Reorder home so Today appears before the deck list.
7. Run typecheck, lint, tests, and Expo web/iOS exports.

## Review Checklist

- The app no longer reads as a stack of identical bordered cards.
- Today is the first obvious action.
- Newsreader is visible on home identity surfaces.
- Deck color is not a left slab.
- Botanical art feels restrained, not mascot-like.
- Copy feels warm on home and does not invade study mode.
- No unrelated screens were redesigned in this slice.
