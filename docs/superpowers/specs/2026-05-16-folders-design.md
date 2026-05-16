# Folders — Design Spec

**Date:** 2026-05-16
**Status:** Approved (Aleece-feedback bundle, build after polish ship)

## Motivation

Aleece's lecture schedule is naturally hierarchical: each week contains daily lectures, each day contains multiple subjects (biochem, cell bio, histology, etc.). Today the library is flat — every imported `.meadow` deck sits at the same level, with day/subject context encoded in long deck names ("Wk 1 Tue: Anatomy + Physi…"). Her own screenshot of Notability shows the structure she wants: **Week 1 → Monday → Biochem / Cell Bio / Histology**.

Folders let her mirror that structure in meadow.

## Scope

**In:**

- Nested folder hierarchy (arbitrary depth) via existing unused `parentId` column
- Drill-in navigation with breadcrumb
- Today card flattens leaf decks across the whole library, with inline folder breadcrumb per row
- `+ New folder` action; deck creation moved to overflow menu
- Import flow gets a prominent folder picker
- Cross-folder moves via long-press / overflow → "Move to…" sheet
- Drag-reorder within a folder (already shipped; works at any level)
- "Library" section rename (was "Decks")

**Out (future work):**

- Auto-organize / prefix-detection migration of existing flat decks
- Multi-select moves
- Folder-level study ("study everything in this folder")
- Folder-level stats / progress aggregation beyond child counts
- Folder icons (color-only for now)

## Data model

Existing schema is sufficient:

- `decks.parentId text` — already present, currently unused. Repurposed as the universal parent pointer.
- `decks.sortIndex integer` — already present from polish bundle. Sort order within a parent.

**New: folder rows in the `decks` table** (no new table).

A row represents a folder iff it has at least one child *and no cards*. There is no explicit `isFolder` flag — folder-ness is structural. To make folders intentionally creatable as empty containers, we add:

- `decks.kind text` — enum `'deck' | 'folder'`, default `'deck'`. Migration backfills `'deck'` for all existing rows.

Rationale: relying purely on structure (children present?) means a brand-new empty folder is indistinguishable from a leaf deck with no cards. The `kind` column makes intent explicit and lets us render the right icon/affordances immediately.

**Queries that change:**

- `listChildren(parentId | null)` — new. Returns folders + decks under a parent, sorted by `sortIndex ASC`.
- `listDueDecks()` — new. Returns all `kind='deck'` rows with due/new cards, regardless of nesting depth, joined with their ancestor breadcrumb. Replaces today's deck filter in `app/index.tsx`.
- `getDeckPath(id)` — new. Returns ancestor chain `[{id, name}, …]` for breadcrumb rendering.
- `moveDeck(id, newParentId)` — new. Updates `parentId`. Recomputes `sortIndex` (appends to end of new parent).
- `reorderDecks(orderedIds, parentId)` — existing function gets a `parentId` argument so reordering is scoped to one parent's children.

**Constraints:**

- `kind='folder'` cannot have cards (enforced at the query layer — `createCard` rejects if the target deck row has `kind === 'folder'`).
- Cycle prevention on move: `moveDeck` walks ancestors of `newParentId` and rejects if `id` appears (a folder can't be moved into its own descendant).

## UI

### Library navigation — drill-in

Tapping a folder pushes a new screen showing that folder's contents. Header shows:

- Breadcrumb pill (`Library › Wk 1`) — tappable to jump up the chain
- Folder name as the page title
- Same `+ New folder` button on the right

Back button returns to the parent screen. Standard iOS stack navigation.

At the library root, the breadcrumb is omitted; the title is the existing "meadow / daily review" header.

### Today card — flattened with inline crumbs

Today continues to show leaf decks with due/new cards, sorted in-progress first then ready. Each row gets a tiny breadcrumb in the meta line:

```
📘  Biochem
    Wk 1 · Mon · 32 new · 2 review              [▶ Resume]
```

The crumb shows the immediate two ancestors (e.g., `Wk 1 · Mon`). For decks at the root, no crumb shown. For deeper nesting, only the closest two ancestors are shown.

Tap behavior unchanged: route to `/study/[deckId]`.

### Creation — `+ New folder` becomes the primary chrome action

- The DECKS section header is renamed to **LIBRARY**.
- The `+ New deck` button is removed from the library header.
- A `+ New folder` button replaces it in the same position with the same visual treatment.
- "New deck" is still reachable via an overflow menu (`•••`) on the library header — the route `/deck/new` still exists, just not in the chrome.
- Import button (top-right file-upload icon) is unchanged.

**Empty library state** copy changes:
- Was: "Start with one deck." / "Create your first deck."
- New: "Start with a folder for this week." / "+ New folder" primary, "Import from Claude" secondary.

### New folder bottom sheet

Triggered by `+ New folder`. Slides up from the bottom.

Contents:
- Title: "New folder"
- Sub-line: "Lands inside *Library*." (or "inside *Wk 1*" if she's drilled in)
- Name text input
- Color row — 6–8 swatches reusing the deck color palette
- "Create folder" primary button

No icon picker — folders are always rendered with a 📁 glyph; color provides the visual identity. Matches Aleece's Notability colored-folder pattern.

After Create, the sheet dismisses and the new folder appears at the **top** of its parent's child list (newest first).

### Import — prominent folder picker

The existing import preview screen adds one row between deck name and icon:

```
Deck name   [Wk 1 Tue: Anatomy + Physi…   ]
Folder      [📁  Wk 1 › Monday      ▾    ]
Icon        🩺  📘  🧠  ...
Color       ●  ●  ●  ●  ...
```

Tapping the folder row opens the same picker sheet used by "Move to…" (one component, two entry points — see below).

**Defaults:**
- Import opened from a folder view → that folder is preselected
- Import opened from the home/library root → root preselected
- `.meadow` file opened from the iOS Files app → root preselected

### Movement — drag for reorder, sheet for cross-folder

Within a single screen, long-press any row → drag-reorder (already shipped). Works for both folders and decks in the same parent.

For cross-folder moves, each row gets a `•••` overflow button (or long-press → action menu) with:
- Reorder (drag in place) — equivalent to long-press-drag
- **Move to…** — opens the folder picker sheet
- Rename
- Delete

The "Move to folder" sheet:
- Drill-in navigator (matches the library's drill-in pattern). Each tap on a folder pushes into that folder; back button returns up the chain.
- "Library" (root) is the starting screen, listing all top-level folders.
- A persistent "Move here" button at the bottom commits the move into the currently-displayed folder.
- Folders that would create a cycle (the item itself or any of its descendants) are shown disabled — visible but not tappable, with a small "(would create a loop)" hint.

### Empty folder state

When she drills into a folder with no children:

- Breadcrumb + folder name header as normal
- Centered illustration (use existing sunflower motif at small size)
- "No decks here yet."
- Primary: `+ New folder` (creates sub-folder)
- Secondary: "Import from Claude" (opens import preselected to this folder)

## Migration

No automated migration. Aleece's 5 existing flat decks remain at the library root after the folder feature ships. She organizes them manually via the "Move to…" sheet — estimated <1 minute for 5 decks. Auto-parsing prefixes would be error-prone and the manual cleanup is the same effort.

The DB migration just adds the `kind` column with default `'deck'` — all existing rows become `kind='deck'`, `parentId` remains null (so they sit at root).

## Files / components affected

**Schema + queries:**
- `db/schema.ts` — add `kind` column
- `db/migrations/0003_deck_kind.sql` + `migrations.js` + `_journal.json`
- `db/queries.ts` — add `listChildren`, `listDueDecks`, `getDeckPath`, `moveDeck`; `reorderDecks` takes `parentId`; `createCard` validates parent kind
- `db/queries.web.ts`, `db/memoryStore.ts` — mirror

**Routes:**
- `app/index.tsx` — top-level becomes the library root view; renders folders + root-level decks via `listChildren(null)`. Today card pulls from `listDueDecks()`.
- `app/folder/[id].tsx` — NEW. Drill-in screen. Same component pattern as index but scoped to a parent.
- `app/folder/new.tsx` — NEW. Modal route for the new-folder sheet.
- `app/import/index.tsx` — add folder picker row, accept `parentId` URL param to preselect.
- `app/+native-intent.tsx` — unchanged (file-open lands at root).

**Components:**
- `components/home/GardenCard.tsx` — extend `TodayDeck` shape with `crumb: string[]`, render in the meta row.
- `components/home/LibraryList.tsx` — NEW. Shared list component used by both index.tsx and folder/[id].tsx. Wraps DraggableFlatList. Renders mixed folder + deck rows.
- `components/home/FolderRow.tsx` — NEW. Sibling of DeckRow. Drill-in chevron, child count display.
- `components/home/DeckRow.tsx` — add overflow (`•••`) button → action sheet.
- `components/library/MoveToSheet.tsx` — NEW. Folder picker tree, used by both Move to… and the import folder picker.
- `components/library/NewFolderSheet.tsx` — NEW. Bottom sheet with name + color.
- `components/home/Breadcrumb.tsx` — NEW. Tappable ancestor chain pill.

## Open questions (none blocking)

- Should the home header (settings/upload icons) follow into drill-in screens, or is the drill-in chrome lighter? Recommend lighter: just back button + breadcrumb + page title + `+ New folder`.
- Folder color count: deck palette has ~8 colors. Reuse all, or curate a folder-friendlier subset? Recommend reuse all.
- Long-press to enter drag mode AND show overflow — which wins? Recommend: long-press = drag (existing), tap on `•••` (visible chevron-or-dots icon on each row) = action menu. Two distinct gestures.

## Risk

Moderate. Touches schema, the main home screen, and creates several new routes/components. Mitigation: ship after the polish bundle has been in Aleece's hands for a few days, so her feedback on the polish layer isn't tangled with folder feedback.
