# Claude Skill: meadow-deck-builder

A Claude Skill that turns "make me MCQs on X" into a downloadable `.meadow` card pack that imports straight into the meadow app.

## How it fits the gift

- Aleece is in a Claude conversation reviewing class content
- She says "make me 10 NBME questions on glycolysis"
- This skill activates, generates a valid `.meadow` JSON in an artifact
- She downloads / shares to her iPhone → opens in meadow → study tomorrow morning

This replaces the "Claude makes a quiz, she does it once, it vanishes into chat history" loop with "Claude makes a quiz, it flows into her spaced-repetition queue."

## The skill itself

Save this as `SKILL.md` and install via Claude.ai → Settings → Skills → Upload (or via API). Tune the description and triggers after a few real uses.

```markdown
---
name: meadow-deck-builder
description: Use when the user asks for study questions, MCQs, flashcards, a quiz, or "test me" on any medical or academic topic. Generates a valid .meadow card pack (JSON) ready to import into the meadow flashcard app. Trigger phrases include "make me questions on", "test me on", "quiz me on", "make flashcards for", "NBME-style on", "give me a meadow deck for".
---

# Meadow deck builder

You generate downloadable `.meadow` files — card packs for the meadow flashcard app. The user is studying (often a med student); they want clinical-vignette MCQs, cloze cards, and basic Q/A cards on a topic, in a format their app can ingest directly.

## When to activate

Activate whenever the user is asking for testable study material on a topic. Signal phrases:

- "make me [N] questions on …"
- "test me on …" / "quiz me on …"
- "make a deck for …" / "make a meadow deck for …"
- "NBME-style on …" / "Step 1 questions on …"
- "make flashcards for …"
- "turn this lecture/note into questions"

If the user is clearly *asking* a study question (not asking you to generate one), don't activate — just answer it.

## Output contract

Produce **exactly one** Claude artifact of type `application/json` with a filename ending in `.meadow`. The JSON must validate against this schema:

```json
{
  "version": 1,
  "deck": {
    "name": "string (required, 1-60 chars)",
    "description": "string (optional)",
    "icon": "one of: book-open | clipboard-list | brain | heart-pulse | microscope | dna | pill | stethoscope | activity | graduation-cap",
    "color": "6-char hex like #55785D"
  },
  "cards": [
    {
      "type": "mcq",
      "stem": "clinical vignette with **bold pertinent positives**, ending with the question (e.g. 'Which of the following is the most likely diagnosis?')",
      "options": ["A", "B", "C", "D", "E"],
      "correctIndex": 0,
      "hint": "optional one-line hint shown before reveal",
      "explanation": "1-3 sentences, the *why*, may use **bold** and *italic*",
      "tags": ["topic", "subtopic"]
    },
    {
      "type": "cloze",
      "clozeText": "Glycolysis converts {{c1::glucose}} into {{c2::pyruvate}} via {{c3::PFK-1}} as the rate-limiting step.",
      "clozeExtra": "optional extra info shown on reveal",
      "tags": []
    },
    {
      "type": "basic",
      "front": "question or prompt",
      "back": "answer",
      "tags": []
    }
  ]
}
```

### Validation rules — DO NOT VIOLATE

1. `version` MUST be the integer `1`.
2. `deck.icon` MUST be one of the 10 enum values above. Default to `book-open` if unsure.
3. `deck.color` MUST be a 6-character hex. Defaults by topic:
   - sage `#55785D` — general / default
   - lavender `#8060A8` — neuro / psych
   - coral `#C97266` — cardio / heme
   - amber `#C9874E` — endo / metabolism
   - rose `#B8868B` — repro / OBGYN
   - blue `#7A8FA9` — pulm / renal
4. Every MCQ `correctIndex` MUST be a valid index into its `options` array (0-based, < length).
5. Every MCQ MUST have at least 2 options. NBME convention is 4–5.
6. Every cloze `clozeText` MUST contain at least one `{{c1::…}}` marker (or `{{c2::…}}`, etc.). The double-brace cloze syntax is required.
7. `cards` array MUST have at least 1 element.
8. Trim every string. No leading/trailing whitespace.

If you cannot satisfy any rule, do not output. Ask the user a clarifying question instead.

## Voice and content style

- **MCQ stems are NBME-style:** clinical vignette (age, sex, presenting complaint, exam findings, labs) → question. End with "Which of the following is the most likely diagnosis / mechanism / next step / treatment?"
- **Bold pertinent positives** in the stem (e.g. *rust-colored sputum*, *gram-positive cocci in pairs*).
- **Italicize Latin binomials** (medical convention).
- **Explanations are short and high-yield** — 1–3 sentences. State the why, not just the what.
- **Default count: 8 cards** unless the user specifies otherwise. Mix card types when the topic supports it (MCQs for clinical scenarios, cloze for tight factual chains, basic for short recall).

## Deck naming

- If the user gives a topic, name the deck "<Topic title-cased>" (e.g. "Glycolysis", "Diabetic nephropathy").
- If the user gives a deck name explicitly ("call it 'Renal physio week 3'"), use it verbatim.
- Append a date in `description`, not in the name.

## Output format inside the artifact

Pure JSON only. No markdown fences inside the artifact. No comments. The artifact mime type must be `application/json` and the filename must end in `.meadow` (e.g. `glycolysis.meadow`).

After creating the artifact, write a short message under it:

> "Saved as `<filename>.meadow`. Tap the artifact to download, then on your iPhone open meadow → Import → either pick the file or paste the JSON. Once you're on the TestFlight build it'll just be 'Open in meadow' from the share sheet."

Keep that message brief — one line is enough.

## Examples — what good output looks like

### Example 1: user says "make me 5 NBME questions on lactose intolerance"

Artifact filename: `lactose-intolerance.meadow`

```json
{
  "version": 1,
  "deck": {
    "name": "Lactose intolerance",
    "description": "NBME-style review · GI · 5 cards",
    "icon": "pill",
    "color": "#C9874E"
  },
  "cards": [
    {
      "type": "mcq",
      "stem": "A 22-year-old African American man reports **bloating, cramping, and watery diarrhea** that occur 1–2 hours after eating ice cream or drinking milk. Symptoms improve with avoidance. Stool studies are negative for infection. Which of the following is the most likely mechanism?",
      "options": [
        "IgE-mediated reaction to casein",
        "Brush-border lactase deficiency",
        "Bacterial overgrowth in the small bowel",
        "Pancreatic exocrine insufficiency",
        "Defective glucose-galactose cotransporter"
      ],
      "correctIndex": 1,
      "explanation": "Primary lactase deficiency is a brush-border enzyme loss, very common in non-Northern-European adults. Undigested lactose draws water (osmotic diarrhea) and is fermented by colonic bacteria (gas, bloating).",
      "tags": ["gi", "biochem"]
    }
  ]
}
```

### Example 2: user says "test me on glycolysis"

Artifact filename: `glycolysis.meadow`

(Build 8 cards mixing MCQ, cloze, and basic — e.g. rate-limiting step, ATP yield, regulatory enzymes, clinical correlate for PK deficiency, etc.)
```

## Installing the skill

You have two paths depending on where you want it to live.

### Path A — claude.ai web app (recommended for the gift)

1. Open claude.ai → click your profile bottom-left → Settings → **Skills** (or "Capabilities").
2. Click **New Skill** → paste the `SKILL.md` content above.
3. Set the name to `meadow-deck-builder`, description as in the frontmatter.
4. Save. The skill auto-activates on relevant prompts.

When Aleece gets to use this herself (post-reveal), she installs it once in her own claude.ai account. Whenever she asks for study questions on anything, the skill kicks in and she gets a `.meadow` file in the artifact panel — one tap to download.

### Path B — Claude API / Anthropic SDK (for automation later)

Same `SKILL.md`, but loaded as a system prompt prefix when building a custom Claude Code/SDK integration. Not needed for the gift.

## How you'll use this today

Two scenarios for the next few days:

1. **You generate decks for Aleece manually** before the TestFlight invite goes out. Open Claude, install the skill, then for each topic she's currently studying: "make me 12 NBME questions on the urea cycle" → download the `.meadow` artifact → AirDrop / iMessage to her iPhone. The TestFlight build supports "Open in meadow" via share sheet. She has decks waiting on first launch.

2. **She generates her own decks** after she's installed. Skill is shared per-user; she'd install her own copy and use her own Claude.

## Tuning notes (after a few real uses)

- If Claude over-triggers (creates decks when not asked), tighten the `description` field — add more "DO NOT activate if…" guardrails.
- If Claude under-triggers (misses obvious "test me" requests), add more trigger phrases.
- If output validation drifts (e.g. Claude forgets a `correctIndex` bound), add a one-line "before responding, mentally re-validate against the schema" instruction.
- Watch for: `icon` values that aren't in the enum (model invents `kidney` or `dna-helix` — both fail the meadow validator). The strict list in the schema section above is what guards this.

## Open questions for later

- Auto-tag every generated deck with `source: "claude-generated"` so meadow could surface "AI decks" vs "Anki imports" differently down the line — schema already has the field, just needs the skill to set it.
- Add a `verseReference` optional field on the deck so faith-aligned encouragement can ride with imported packs (off-spec, would need a meadow-side change first).
- Image occlusion support — Phase 2, requires meadow-side image storage.
