import type { Card } from '../../data/card.model';
import { MAX_ATTEMPTS } from './constants';
import type { CropFocus, GameMode } from './puzzle-selector';

export type RoundStatus = 'playing' | 'won' | 'lost';

export interface GuessRecord {
  readonly card: Card;
  readonly isCorrect: boolean;
  readonly attemptNumber: number;
}

export interface RoundState {
  readonly mode: GameMode;
  readonly dateKey: string | null;
  readonly targetCard: Card;
  readonly focus: CropFocus;
  readonly guesses: readonly GuessRecord[];
  readonly status: RoundStatus;
  readonly maxAttempts: number;
}

export type GuessRejectionReason = 'round-finished' | 'duplicate-guess' | 'invalid-card';

export type SubmitGuessResult =
  | { readonly accepted: true; readonly state: RoundState }
  | { readonly accepted: false; readonly reason: GuessRejectionReason; readonly state: RoundState };

export function createRoundState(
  mode: GameMode,
  targetCard: Card,
  focus: CropFocus,
  dateKey: string | null = null,
  maxAttempts: number = MAX_ATTEMPTS,
): RoundState {
  return {
    mode,
    dateKey,
    targetCard,
    focus,
    guesses: [],
    status: 'playing',
    maxAttempts,
  };
}

export function getWrongGuessCount(state: RoundState): number {
  let wrongCount = 0;
  for (const guess of state.guesses) {
    if (!guess.isCorrect) {
      wrongCount++;
    }
  }
  return wrongCount;
}

export function getRemainingAttempts(state: RoundState): number {
  return Math.max(0, state.maxAttempts - state.guesses.length);
}

export function submitGuess(
  state: RoundState,
  guessedCard: Card | null | undefined,
): SubmitGuessResult {
  if (state.status !== 'playing') {
    return { accepted: false, reason: 'round-finished', state };
  }

  if (!guessedCard) {
    return { accepted: false, reason: 'invalid-card', state };
  }

  if (state.guesses.some((guess) => guess.card.id === guessedCard.id)) {
    return { accepted: false, reason: 'duplicate-guess', state };
  }

  const isCorrect = guessedCard.id === state.targetCard.id;
  const attemptNumber = state.guesses.length + 1;
  const nextGuesses: readonly GuessRecord[] = [
    ...state.guesses,
    { card: guessedCard, isCorrect, attemptNumber },
  ];

  let nextStatus: RoundStatus = 'playing';
  if (isCorrect) {
    nextStatus = 'won';
  } else if (nextGuesses.length >= state.maxAttempts) {
    nextStatus = 'lost';
  }

  return {
    accepted: true,
    state: {
      ...state,
      guesses: nextGuesses,
      status: nextStatus,
    },
  };
}

/**
 * Safely replays saved guessed card IDs onto a fresh daily round.
 * Unknown or removed card IDs are skipped for patch resilience.
 */
export function rehydrateDailyRound(
  baseState: RoundState,
  cards: readonly Card[],
  guessedIds: readonly string[],
): RoundState {
  const cardById = new Map<string, Card>();
  for (const card of cards) {
    cardById.set(card.id, card);
  }

  let state = baseState;
  for (const id of guessedIds) {
    const card = cardById.get(id);
    if (!card) {
      continue;
    }
    const result = submitGuess(state, card);
    if (result.accepted) {
      state = result.state;
    }
    if (state.status !== 'playing') {
      break;
    }
  }

  return state;
}
