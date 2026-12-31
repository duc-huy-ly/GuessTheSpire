import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FULL_CARD_HEIGHT,
  FULL_CARD_WIDTH,
  formatCardColorLabel,
  formatCardDescription,
  formatCardDisplayName,
  type RoundState,
} from '../../core/engine';

@Component({
  selector: 'app-round-result',
  imports: [RouterLink],
  template: `
    <section
      aria-live="polite"
      class="animate-card-reveal flex flex-col gap-5 rounded-2xl border p-5"
      [class]="
        isWon()
          ? 'border-win-border/75 bg-win-bg/65'
          : 'border-loss-border/75 bg-loss-bg/65'
      "
    >
      <div class="flex flex-col gap-1">
        <h2
          class="font-display text-2xl font-bold tracking-wide"
          [class]="isWon() ? 'text-win-text' : 'text-loss-text'"
        >
          {{ isWon() ? 'Card identified' : 'Out of attempts' }}
        </h2>
        <p class="text-sm text-parchment/90">
          @if (isWon()) {
            Solved in {{ round().guesses.length }} of {{ round().maxAttempts }} attempts.
          } @else {
            The card was {{ displayName() }}.
          }
        </p>
      </div>

      <div class="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <img
          [src]="round().targetCard.cardImagePath"
          [alt]="'Full rendered card for ' + displayName()"
          [attr.width]="fullCardWidth"
          [attr.height]="fullCardHeight"
          class="h-auto w-44 shrink-0 rounded-xl drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)] sm:w-48"
        />

        <div class="flex min-w-0 flex-1 flex-col gap-3 text-center sm:text-left">
          <div>
            <h3 class="font-display text-xl font-bold text-parchment">{{ displayName() }}</h3>
          </div>

          <dl class="flex flex-wrap justify-center gap-2 sm:justify-start">
            <div
              class="rounded-lg border px-2.5 py-1 text-xs font-medium"
              [class]="'character-pill-' + round().targetCard.color"
            >
              <dt class="sr-only">Character</dt>
              <dd>{{ colorLabel() }}</dd>
            </div>
            <div
              class="rounded-lg border border-slate-line bg-slate-deep px-2.5 py-1 text-xs font-medium text-parchment"
            >
              <dt class="sr-only">Type</dt>
              <dd>{{ typeLabel() }}</dd>
            </div>
            <div
              class="rounded-lg border border-slate-line bg-slate-deep px-2.5 py-1 text-xs font-medium text-parchment"
            >
              <dt class="sr-only">Rarity</dt>
              <dd>{{ rarityLabel() }}</dd>
            </div>
            <div
              class="rounded-lg border border-gold-500/45 bg-gold-800/35 px-2.5 py-1 text-xs font-semibold text-gold-300"
            >
              <dt class="sr-only">Energy cost</dt>
              <dd>{{ costLabel() }}</dd>
            </div>
          </dl>

          @if (descriptionText()) {
            <p class="whitespace-pre-line text-sm leading-relaxed text-parchment/90">
              {{ descriptionText() }}
            </p>
          }

          <div class="pt-1">
            @if (round().mode === 'unlimited') {
              <button
                type="button"
                (click)="playAgain.emit()"
                class="inline-flex items-center justify-center rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-obsidian transition-colors hover:bg-gold-400 active:bg-gold-600"
              >
                Play another card
              </button>
            } @else {
              <div class="flex flex-col items-center gap-2.5 sm:items-start">
                <a
                  routerLink="/unlimited"
                  class="inline-flex items-center justify-center rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-obsidian transition-colors hover:bg-gold-400 active:bg-gold-600"
                >
                  Try Unlimited
                </a>
                <p class="text-xs text-mist">Next daily card arrives at local midnight.</p>
              </div>
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class RoundResult {
  readonly round = input.required<RoundState>();
  readonly duplicateNames = input.required<ReadonlySet<string>>();
  readonly playAgain = output<void>();

  protected readonly fullCardWidth = FULL_CARD_WIDTH;
  protected readonly fullCardHeight = FULL_CARD_HEIGHT;

  protected readonly isWon = computed(() => this.round().status === 'won');

  protected readonly displayName = computed(() =>
    formatCardDisplayName(this.round().targetCard, this.duplicateNames()),
  );

  protected readonly colorLabel = computed(() =>
    formatCardColorLabel(this.round().targetCard.color),
  );

  protected readonly typeLabel = computed(() => capitalize(this.round().targetCard.type));
  protected readonly rarityLabel = computed(() => capitalize(this.round().targetCard.rarity));

  protected readonly costLabel = computed(() => {
    const cost = this.round().targetCard.cost;
    if (cost === null) {
      return 'Unplayable';
    }
    if (cost === 'X') {
      return 'Cost X';
    }
    return `Cost ${cost}`;
  });

  protected readonly descriptionText = computed(() =>
    formatCardDescription(this.round().targetCard.description),
  );
}

function capitalize(value: string): string {
  return value.length > 0 ? value[0]!.toUpperCase() + value.slice(1) : value;
}
