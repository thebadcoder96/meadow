# Botanical Asset System

Meadow uses botanicals as quiet state language, not general decoration. Keep assets separated by surface so the app stays calm instead of repeating the same flower everywhere.

## Style

- Vintage botanical engraving with soft watercolor wash.
- Delicate warm-brown ink strokes.
- Palette: sage greens, dusty rose, amber/ochre, lavender, cream, warm brown.
- Assets should feel hand-drawn and personal, not geometric SVG primitives or stock clipart.
- Motion is reserved for meaningful moments: study progress, session completion, and small state transitions.

## Asset Families

### Today Card

Used in `components/home/GardenCard.tsx`.

- `todayRestCosmos` - nothing due
- `daisy` - review-heavy day
- `lavender` - tiny stack
- `rosebud` - steady stack
- `lily` - big meadow day
- `forgetMeNot` - heavy lift day

These are the main home-state flowers. They should be larger and more present than verse/stamp assets.

### Verse Strip

Used in `components/home/VerseStrip.tsx`.

- `verseOlive`
- `verseTwoLeaf`
- `verseVine`

These rotate when the verse is tapped. They should stay small, quiet, and left-aligned.

### Study Card Stamps

Used in `components/study/StudyStamp.tsx`.

- `stampFern`
- `stampEucalyptus`
- `stampClover`
- `stampBluebell`
- `stampPoppyPod`
- `stampViolet`

These are faint paper-stamp motifs on basic/cloze cards. They should not reuse Today flowers or completion flowers.

### Study Progress

Used in `components/study/BotanicalProgressRail.tsx`.

- `botanical-progress-vine.png`

This is the animated vine rail in the study header.

### Session Completion

Used in `components/study/CompletionFlower.tsx` and `components/study/SessionSummary.tsx`.

- `completion-sunflower`
- `completion-rose`
- `completion-lily`
- `completion-daisy`
- `completion-forget-me-not`

These are the grand flowers. They should feel more celebratory than card stamps and home corner motifs.

### Import

Used in `app/import/index.tsx`.

Empty-state pool:

- `openingTulip`
- `rosebud`
- `lily`
- `importGreeting`
- `sunflower`

`importGreeting` is the potted seedling/bouquet asset. It works especially well as the import/unboxing image because it reads as "bringing something into the garden."

Import errors use:

- `wiltedBell`

Import corners use:

- `cornerVineA`
- `cornerVineB`
- `cornerFern`

### Dialogs And Confirm Modals

Used through `components/library/ConfirmModal.tsx`.

- `leavingPetal` - leaving a study session
- `fallingLeaves` - delete/remove/letting go
- `wiltedBell` - errors or unreadable files
- `closedBud` - neutral "are you sure?" prompts, available but not heavily used yet
- `freshSprigGreen` - success/import-complete moments, available but not heavily used yet

These assets must remain legible at about 56px inside a modal circle.

### Corner Accents

Used through `components/library/CornerVine.tsx`.

- `cornerVineA`
- `cornerVineB`
- `cornerFern`

These are background accents for cards, sheets, folder screens, Settings, and library surfaces. Keep opacity low, usually `0.14` to `0.18`.

## Generated Sheets

The latest generated source/contact sheets are kept in `assets/` for recropping or review:

- `botanical-corner-assets-sheet.png`
- `botanical-dialog-assets-sheet.png`
- `botanical-import-assets-sheet.png`
- `botanical-new-ui-assets-contact.png`

## Rules For Adding More

- Add a new asset only when it has a distinct job.
- Do not reuse one flower family everywhere.
- Today flowers, study stamps, completion flowers, and dialog symbols should stay visually related but functionally separate.
- Prefer one meaningful botanical per surface over multiple decorative elements.
