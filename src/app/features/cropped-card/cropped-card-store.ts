import { Service, computed, effect, inject, signal, untracked } from '@angular/core';
import type { Card } from '../../data/card.model';
import { CardRepository } from '../../data/card.repository';
import {
  computeCropWindow,
  createRoundState,
  getDuplicateNameSet,
  getLocalDateKey,
  getRemainingAttempts,
  getWrongGuessCount,
  getZoomForRound,
  rehydrateDailyRound,
  selectDailyPuzzle,
  selectRandomPuzzle,
  submitGuess,
  type GameMode,
  type RoundState,
  type SubmitGuessResult,
} from '../../core/engine';
import { DailyStorage } from '../../core/storage/daily-storage';

@Service()
export class CroppedCardStore {
  private readonly cardRepository = inject(CardRepository);
  private readonly dailyStorage = inject(DailyStorage);

  readonly mode = signal<GameMode>('daily');
  readonly dailyDateKey = signal<string>(getLocalDateKey());
  private readonly dailyRoundSignal = signal<RoundState | null>(null);
  private readonly unlimitedRoundSignal = signal<RoundState | null>(null);

  readonly cards = computed<readonly Card[]>(() => this.cardRepository.cards.value());
  readonly isLoading = computed<boolean>(() => this.cardRepository.cards.isLoading());
  readonly loadError = computed<unknown>(() => this.cardRepository.cards.error());

  readonly duplicateNames = computed<ReadonlySet<string>>(() => getDuplicateNameSet(this.cards()));

  readonly activeRound = computed<RoundState | null>(() =>
    this.mode() === 'daily' ? this.dailyRoundSignal() : this.unlimitedRoundSignal(),
  );

  readonly guessedIds = computed<ReadonlySet<string>>(() => {
    const round = this.activeRound();
    if (!round) {
      return new Set<string>();
    }
    return new Set(round.guesses.map((guess) => guess.card.id));
  });

  readonly wrongGuessCount = computed<number>(() => {
    const round = this.activeRound();
    return round ? getWrongGuessCount(round) : 0;
  });

  readonly remainingAttempts = computed<number>(() => {
    const round = this.activeRound();
    return round ? getRemainingAttempts(round) : 0;
  });

  readonly currentZoom = computed<number>(() => {
    const round = this.activeRound();
    if (!round) {
      return 1;
    }
    return getZoomForRound(this.wrongGuessCount(), round.status);
  });

  readonly currentCropWindow = computed(() => {
    const round = this.activeRound();
    const focus = round?.focus ?? { cx: 0.5, cy: 0.5 };
    return computeCropWindow(focus, this.currentZoom());
  });

  constructor() {
    effect(() => {
      const cards = this.cards();
      const dateKey = this.dailyDateKey();
      if (cards.length === 0) {
        return;
      }

      untracked(() => {
        const currentDaily = this.dailyRoundSignal();
        if (!currentDaily || currentDaily.dateKey !== dateKey) {
          this.initDailyRound(cards, dateKey);
        }
        if (!this.unlimitedRoundSignal()) {
          this.initUnlimitedRound(cards);
        }
      });
    });
  }

  setMode(mode: GameMode): void {
    const todayKey = getLocalDateKey();
    if (todayKey !== this.dailyDateKey()) {
      this.dailyDateKey.set(todayKey);
    }
    this.mode.set(mode);
  }

  submitCardGuess(card: Card): SubmitGuessResult | null {
    const current = this.activeRound();
    if (!current) {
      return null;
    }

    const result = submitGuess(current, card);
    if (!result.accepted) {
      return result;
    }

    if (current.mode === 'daily') {
      this.dailyRoundSignal.set(result.state);
      if (result.state.dateKey) {
        this.dailyStorage.save({
          dateKey: result.state.dateKey,
          targetCardId: result.state.targetCard.id,
          guessedIds: result.state.guesses.map((guess) => guess.card.id),
        });
      }
    } else {
      this.unlimitedRoundSignal.set(result.state);
    }

    return result;
  }

  startNewUnlimitedRound(): void {
    const cards = this.cards();
    if (cards.length === 0) {
      return;
    }
    const previousCardId = this.unlimitedRoundSignal()?.targetCard.id;
    this.initUnlimitedRound(cards, previousCardId);
  }

  retryLoad(): void {
    this.cardRepository.cards.reload();
  }

  private initDailyRound(cards: readonly Card[], dateKey: string): void {
    const selection = selectDailyPuzzle(cards, dateKey);
    const baseState = createRoundState('daily', selection.card, selection.focus, dateKey);
    const saved = this.dailyStorage.load(dateKey, selection.card.id);
    const round = saved
      ? rehydrateDailyRound(baseState, cards, saved.guessedIds)
      : baseState;
    this.dailyRoundSignal.set(round);
  }

  private initUnlimitedRound(cards: readonly Card[], excludeCardId?: string): void {
    const selection = selectRandomPuzzle(cards, excludeCardId);
    const round = createRoundState('unlimited', selection.card, selection.focus, null);
    this.unlimitedRoundSignal.set(round);
  }
}
