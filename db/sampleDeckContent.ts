export const SAMPLE_DECK_NAME = 'Sample: Meadow Basics';
export const SAMPLE_DECK_COLOR = '#55785D';
export const SAMPLE_DECK_EMOJI = '🌱';
export const SEED_FLAG_KEY = 'initial_seed_done';

export interface SampleCard {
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

export const SAMPLE_CARDS: SampleCard[] = [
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
