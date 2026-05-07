import { fsrs as fsrsCreate, generatorParameters, Rating as FsrsRating, State as FsrsState, type Card as FsrsCard, type Grade } from 'ts-fsrs';
import type { Card } from '@/db/schema';

export const Rating = {
  Again: FsrsRating.Again,
  Hard: FsrsRating.Hard,
  Good: FsrsRating.Good,
  Easy: FsrsRating.Easy,
} as const;

export type RatingValue = (typeof Rating)[keyof typeof Rating];

const scheduler = fsrsCreate(generatorParameters({ enable_fuzz: true }));

function toFsrsCard(card: Card): FsrsCard {
  return {
    due: new Date(card.due),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsedDays,
    scheduled_days: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    learning_steps: card.learningSteps ?? 0,
    state: card.state as FsrsState,
    last_review: card.lastReview ? new Date(card.lastReview) : undefined,
  };
}

export interface SchedulePreview {
  scheduledDays: number;
  due: Date;
}

export function previewSchedule(card: Card, now = new Date()): Record<'again' | 'hard' | 'good' | 'easy', SchedulePreview> {
  const next = scheduler.repeat(toFsrsCard(card), now);
  const make = (k: Grade): SchedulePreview => ({
    scheduledDays: next[k].card.scheduled_days,
    due: next[k].card.due,
  });
  return {
    again: make(FsrsRating.Again),
    hard: make(FsrsRating.Hard),
    good: make(FsrsRating.Good),
    easy: make(FsrsRating.Easy),
  };
}

export interface ApplyResult {
  card: Pick<Card, 'due' | 'stability' | 'difficulty' | 'elapsedDays' | 'scheduledDays' | 'reps' | 'lapses' | 'learningSteps' | 'state' | 'lastReview'>;
  review: { rating: RatingValue; reviewedAt: number };
}

export function applyRating(card: Card, rating: RatingValue, now = new Date()): ApplyResult {
  const next = scheduler.repeat(toFsrsCard(card), now);
  const updated = next[rating as Grade].card;
  return {
    card: {
      due: updated.due.getTime(),
      stability: updated.stability,
      difficulty: updated.difficulty,
      elapsedDays: updated.elapsed_days,
      scheduledDays: updated.scheduled_days,
      reps: updated.reps,
      lapses: updated.lapses,
      learningSteps: updated.learning_steps,
      state: updated.state,
      lastReview: now.getTime(),
    },
    review: { rating, reviewedAt: now.getTime() },
  };
}

export function formatInterval(scheduledDays: number): string {
  if (scheduledDays < 1 / 1440) return '<1m';
  if (scheduledDays < 1 / 24) return `${Math.max(1, Math.round(scheduledDays * 1440))}m`;
  if (scheduledDays < 1) return `${Math.max(1, Math.round(scheduledDays * 24))}h`;
  if (scheduledDays < 30) return `${Math.round(scheduledDays)}d`;
  if (scheduledDays < 365) return `${Math.round(scheduledDays / 30)}mo`;
  return `${Math.round(scheduledDays / 365)}y`;
}
