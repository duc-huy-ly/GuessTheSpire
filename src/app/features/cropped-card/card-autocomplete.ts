import { Component, computed, input, output, signal } from '@angular/core';
import { disabled as fieldDisabled, form, FormField } from '@angular/forms/signals';
import type { Card } from '../../data/card.model';
import {
  filterCardSuggestions,
  findExactCardMatch,
  formatCardColorLabel,
  formatCardDisplayName,
  normalizeSearchText,
} from '../../core/engine';

let nextInstanceId = 0;

@Component({
  selector: 'app-card-autocomplete',
  imports: [FormField],
  template: `
    <form class="flex flex-col gap-3" (submit)="handleFormSubmit($event)" novalidate>
      <div class="flex flex-col gap-1.5">
        <label [attr.for]="inputId" class="text-sm font-medium text-parchment">
          Search for a card name
        </label>
        <p [id]="hintId" class="text-xs text-mist">
          Type a name and pick from the list. Use arrow keys to browse and Enter to guess.
        </p>
      </div>

      <div class="relative flex flex-col gap-2.5 sm:flex-row">
        <div class="relative flex-1">
          <input
            [id]="inputId"
            type="text"
            [formField]="guessForm.query"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            placeholder="Search cards (e.g. Bash, Strike, Defend)..."
            aria-autocomplete="list"
            [attr.aria-expanded]="isListboxVisible()"
            [attr.aria-controls]="listboxId"
            [attr.aria-activedescendant]="activeDescendantId()"
            [attr.aria-describedby]="errorMessage() ? hintId + ' ' + errorId : hintId"
            [attr.aria-invalid]="errorMessage() ? 'true' : null"
            (focus)="onFocus()"
            (blur)="onBlur()"
            (input)="onQueryInput()"
            (keydown)="onKeydown($event)"
            class="w-full rounded-xl border border-slate-line bg-slate-raised px-4 py-3 text-base text-parchment placeholder:text-mist/70 transition-colors focus:border-gold-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 disabled:cursor-not-allowed disabled:opacity-60"
          />

          @if (isListboxVisible()) {
            <ul
              [id]="listboxId"
              role="listbox"
              aria-label="Matching cards"
              class="absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-gold-500/40 bg-slate-deep p-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.9)]"
            >
              @if (suggestions().length > 0) {
                @for (card of suggestions(); track card.id; let idx = $index) {
                  <li
                    [id]="optionId(idx)"
                    role="option"
                    [attr.aria-selected]="idx === activeIndex()"
                    (mousedown)="$event.preventDefault()"
                    (mouseenter)="activeIndex.set(idx)"
                    (click)="selectAndSubmit(card)"
                    [class]="
                      idx === activeIndex()
                        ? 'flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-slate-hover px-3 py-2.5 text-sm text-gold-300 ring-1 ring-gold-500/50'
                        : 'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm text-parchment hover:bg-slate-raised'
                    "
                  >
                    <span class="font-medium">{{ displayNameFor(card) }}</span>
                    @if (isDuplicateName(card)) {
                      <span
                        class="rounded-md border px-2 py-0.5 text-xs font-medium"
                        [class]="'character-pill-' + card.color"
                      >
                        {{ colorLabel(card) }}
                      </span>
                    }
                  </li>
                }
              } @else {
                <li class="px-3 py-2.5 text-sm text-mist" role="option" aria-disabled="true">
                  No unguessed cards match "{{ queryText() }}".
                </li>
              }
            </ul>
          }
        </div>

        <button
          type="submit"
          [disabled]="disabled()"
          class="inline-flex shrink-0 items-center justify-center rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-obsidian transition-colors hover:bg-gold-400 active:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Guess card
        </button>
      </div>

      @if (errorMessage()) {
        <p
          [id]="errorId"
          role="alert"
          class="rounded-lg border border-loss-border/70 bg-loss-bg px-3 py-2 text-sm text-loss-text"
        >
          {{ errorMessage() }}
        </p>
      }
    </form>
  `,
})
export class CardAutocomplete {
  readonly cards = input.required<readonly Card[]>();
  readonly guessedIds = input.required<ReadonlySet<string>>();
  readonly duplicateNames = input.required<ReadonlySet<string>>();
  readonly disabled = input<boolean>(false);

  readonly cardSubmitted = output<Card>();

  private readonly instanceId = ++nextInstanceId;
  protected readonly inputId = `card-search-${this.instanceId}`;
  protected readonly listboxId = `card-listbox-${this.instanceId}`;
  protected readonly hintId = `card-hint-${this.instanceId}`;
  protected readonly errorId = `card-error-${this.instanceId}`;

  protected readonly queryModel = signal({ query: '' });
  protected readonly guessForm = form(this.queryModel, (schemaPath) => {
    fieldDisabled(schemaPath.query, () => this.disabled());
  });

  protected readonly isOpen = signal(false);
  protected readonly activeIndex = signal(-1);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly queryText = computed(() => this.queryModel().query);
  protected readonly hasSearchText = computed(() => normalizeSearchText(this.queryText()).length > 0);

  protected readonly suggestions = computed<Card[]>(() =>
    filterCardSuggestions(
      this.cards(),
      this.queryText(),
      this.guessedIds(),
      this.duplicateNames(),
      12,
    ),
  );

  protected readonly isListboxVisible = computed(
    () => !this.disabled() && this.isOpen() && this.hasSearchText(),
  );

  protected readonly activeDescendantId = computed(() => {
    if (!this.isListboxVisible()) {
      return null;
    }
    const idx = this.activeIndex();
    const list = this.suggestions();
    if (idx >= 0 && idx < list.length) {
      return this.optionId(idx);
    }
    return null;
  });

  protected optionId(index: number): string {
    return `card-option-${this.instanceId}-${index}`;
  }

  protected displayNameFor(card: Card): string {
    return formatCardDisplayName(card, this.duplicateNames());
  }

  protected isDuplicateName(card: Card): boolean {
    return this.duplicateNames().has(card.name.trim().toLowerCase());
  }

  protected colorLabel(card: Card): string {
    return formatCardColorLabel(card.color);
  }

  protected onFocus(): void {
    if (!this.disabled()) {
      this.isOpen.set(true);
    }
  }

  protected onBlur(): void {
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  protected onQueryInput(): void {
    this.errorMessage.set(null);
    this.isOpen.set(true);
    this.activeIndex.set(-1);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    const list = this.suggestions();

    switch (event.key) {
      case 'ArrowDown': {
        if (!this.hasSearchText()) {
          return;
        }
        event.preventDefault();
        this.isOpen.set(true);
        if (list.length > 0) {
          this.activeIndex.update((current) => (current + 1) % list.length);
        }
        break;
      }
      case 'ArrowUp': {
        if (!this.hasSearchText()) {
          return;
        }
        event.preventDefault();
        this.isOpen.set(true);
        if (list.length > 0) {
          this.activeIndex.update((current) => (current <= 0 ? list.length - 1 : current - 1));
        }
        break;
      }
      case 'Escape': {
        if (this.isOpen()) {
          event.preventDefault();
          this.isOpen.set(false);
          this.activeIndex.set(-1);
        }
        break;
      }
      case 'Enter': {
        const idx = this.activeIndex();
        if (this.isListboxVisible() && idx >= 0 && idx < list.length) {
          event.preventDefault();
          this.selectAndSubmit(list[idx]!);
        }
        break;
      }
    }
  }

  protected handleFormSubmit(event: Event): void {
    event.preventDefault();
    if (this.disabled()) {
      return;
    }

    const rawQuery = this.queryText();
    const normalized = normalizeSearchText(rawQuery);
    if (!normalized) {
      this.errorMessage.set('Enter a card name before guessing.');
      return;
    }

    const list = this.suggestions();
    const idx = this.activeIndex();
    if (idx >= 0 && idx < list.length) {
      this.selectAndSubmit(list[idx]!);
      return;
    }

    const exact = findExactCardMatch(
      this.cards(),
      rawQuery,
      this.guessedIds(),
      this.duplicateNames(),
    );
    if (exact) {
      this.selectAndSubmit(exact);
      return;
    }

    const duplicateMatches = this.cards().filter(
      (card) => normalizeSearchText(card.name) === normalized,
    );
    if (duplicateMatches.length > 1) {
      const unguessedCount = duplicateMatches.filter((card) => !this.guessedIds().has(card.id)).length;
      if (unguessedCount === 0) {
        this.errorMessage.set('You already guessed every variant of that card.');
      } else {
        this.errorMessage.set(
          'Multiple cards share this name. Choose a character variant from the list.',
        );
      }
      this.isOpen.set(true);
      return;
    }

    const alreadyGuessed = this.cards().find((card) => {
      if (!this.guessedIds().has(card.id)) {
        return false;
      }
      const displayName = formatCardDisplayName(card, this.duplicateNames());
      return (
        normalizeSearchText(displayName) === normalized ||
        normalizeSearchText(card.name) === normalized
      );
    });
    if (alreadyGuessed) {
      this.errorMessage.set(
        `You already guessed ${formatCardDisplayName(alreadyGuessed, this.duplicateNames())}.`,
      );
      return;
    }

    if (list.length === 1) {
      this.selectAndSubmit(list[0]!);
      return;
    }

    this.errorMessage.set('Card not found. Select a valid card from the suggestion list.');
    this.isOpen.set(true);
  }

  protected selectAndSubmit(card: Card): void {
    this.errorMessage.set(null);
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.queryModel.set({ query: '' });
    this.cardSubmitted.emit(card);
  }
}
