import type { Card } from '../../data/card.model';
import { DATASET_VERSION_SALT, SAFE_CROP_MAX, SAFE_CROP_MIN } from './constants';
import { createMulberry32, hashStringToSeed } from './prng';

export type GameMode = 'daily' | 'unlimited';

export interface CropFocus {
  readonly cx: number;
  readonly cy: number;
}

export interface PuzzleSelection {
  readonly card: Card;
  readonly focus: CropFocus;
  readonly dateKey: string | null;
}

function randomInSafeZone(random: () => number): number {
  const clamped = Math.min(Math.max(random(), 0), 0.999999999);
  return SAFE_CROP_MIN + clamped * (SAFE_CROP_MAX - SAFE_CROP_MIN);
}

export function selectDailyPuzzle(
  cards: readonly Card[],
  dateKey: string,
  salt: string = DATASET_VERSION_SALT,
): PuzzleSelection {
  if (cards.length === 0) {
    throw new Error('Cannot select a daily puzzle from an empty card pool.');
  }

  const seed = hashStringToSeed(`${dateKey}:${salt}`);
  const random = createMulberry32(seed);

  const index = Math.floor(random() * cards.length);
  const card = cards[index]!;
  const focus: CropFocus = {
    cx: randomInSafeZone(random),
    cy: randomInSafeZone(random),
  };

  return { card, focus, dateKey };
}

export function selectRandomPuzzle(
  cards: readonly Card[],
  excludeCardId?: string,
  random: () => number = Math.random,
): PuzzleSelection {
  if (cards.length === 0) {
    throw new Error('Cannot select a random puzzle from an empty card pool.');
  }

  const candidates =
    excludeCardId && cards.length > 1
      ? cards.filter((card) => card.id !== excludeCardId)
      : cards;
  const pool = candidates.length > 0 ? candidates : cards;

  const clamped = Math.min(Math.max(random(), 0), 0.999999999);
  const index = Math.floor(clamped * pool.length);
  const card = pool[index]!;
  const focus: CropFocus = {
    cx: randomInSafeZone(random),
    cy: randomInSafeZone(random),
  };

  return { card, focus, dateKey: null };
}
