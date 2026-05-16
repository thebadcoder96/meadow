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
  sortIndex: integer('sort_index').notNull().default(0),
  kind: text('kind', { enum: ['deck', 'folder'] }).notNull().default('deck'),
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
  learningSteps: integer('learning_steps').notNull().default(0),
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
