import { Component, effect, inject, input } from '@angular/core';
import type { Card } from '../../data/card.model';
import type { GameMode } from '../../core/engine';
import { CardAutocomplete } from './card-autocomplete';
import { CroppedArtViewer } from './cropped-art-viewer';
import { CroppedCardStore } from './cropped-card-store';
import { GuessList } from './guess-list';
import { RoundResult } from './round-result';

@Component({
  selector: 'app-cropped-card-page',
  imports: [CroppedArtViewer, CardAutocomplete, GuessList, RoundResult],
  template: `
    <div class="flex flex-1 flex-col gap-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="font-display text-2xl font-bold tracking-wide text-parchment sm:text-3xl">
            {{ mode() === 'daily' ? 'Daily Card' : 'Unlimited Practice' }}
          </h1>
          <p class="mt-1 text-sm text-mist">
            @if (mode() === 'daily') {
              Puzzle for {{ store.dailyDateKey() }}. Every wrong guess widens the frame.
            } @else {
              Identify random cards from the full Slay the Spire 2 pool with no daily limit.
            }
          </p>
        </div>

        @if (mode() === 'unlimited' && store.activeRound()?.status === 'playing') {
          <button
            type="button"
            (click)="store.startNewUnlimitedRound()"
            class="rounded-xl border border-slate-line bg-slate-deep px-4 py-2 text-sm font-semibold text-parchment transition-colors hover:border-gold-500/60 hover:bg-slate-raised"
          >
            New card
          </button>
        }
      </div>

      @if (store.isLoading()) {
        <div class="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]" aria-busy="true">
          <div class="aspect-[25/19] w-full animate-pulse rounded-2xl border border-slate-line bg-slate-deep"></div>
          <div class="flex flex-col gap-4 rounded-2xl border border-slate-line bg-slate-deep p-5">
            <div class="h-12 w-full animate-pulse rounded-xl bg-slate-raised"></div>
            <div class="h-10 w-full animate-pulse rounded-xl bg-slate-raised/70"></div>
            <div class="h-10 w-full animate-pulse rounded-xl bg-slate-raised/60"></div>
            <div class="h-10 w-full animate-pulse rounded-xl bg-slate-raised/50"></div>
          </div>
        </div>
      } @else if (store.loadError()) {
        <div
          role="alert"
          class="spire-panel flex flex-col items-start gap-4 rounded-2xl border-loss-border/70 p-6"
        >
          <div>
            <h2 class="font-display text-xl font-bold text-loss-text">Could not load card data</h2>
            <p class="mt-1 text-sm text-mist">
              The local card catalog failed to load. Refresh the page or try loading it again.
            </p>
          </div>
          <button
            type="button"
            (click)="store.retryLoad()"
            class="rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-obsidian transition-colors hover:bg-gold-400"
          >
            Retry loading cards
          </button>
        </div>
      } @else if (store.activeRound(); as round) {
        <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.9fr)]">
          <app-cropped-art-viewer
            [imagePath]="round.targetCard.imagePath"
            [cropWindow]="store.currentCropWindow()"
            [revealed]="round.status !== 'playing'"
            [won]="round.status === 'won'"
            [revealedCardName]="round.status !== 'playing' ? round.targetCard.name : null"
            [attemptCount]="round.guesses.length"
            [maxAttempts]="round.maxAttempts"
          />

          <div class="spire-panel flex flex-col gap-6 rounded-2xl p-5 sm:p-6">
            @if (round.status === 'playing') {
              <app-card-autocomplete
                [cards]="store.cards()"
                [guessedIds]="store.guessedIds()"
                [duplicateNames]="store.duplicateNames()"
                [disabled]="false"
                (cardSubmitted)="onCardSubmitted($event)"
              />
            } @else {
              <app-round-result
                [round]="round"
                [duplicateNames]="store.duplicateNames()"
                (playAgain)="store.startNewUnlimitedRound()"
              />
            }

            <app-guess-list
              [guesses]="round.guesses"
              [maxAttempts]="round.maxAttempts"
              [duplicateNames]="store.duplicateNames()"
            />
          </div>
        </div>
      } @else {
        <div class="spire-panel rounded-2xl p-6 text-sm text-mist">
          No cards are available in the catalog yet.
        </div>
      }
    </div>
  `,
})
export class CroppedCardPage {
  readonly mode = input<GameMode>('daily');
  protected readonly store = inject(CroppedCardStore);

  constructor() {
    effect(() => {
      this.store.setMode(this.mode());
    });
  }

  protected onCardSubmitted(card: Card): void {
    this.store.submitCardGuess(card);
  }
}
