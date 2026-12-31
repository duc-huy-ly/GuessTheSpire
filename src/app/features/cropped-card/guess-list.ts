import { Component, computed, input } from '@angular/core';
import { formatCardDisplayName, type GuessRecord } from '../../core/engine';

interface GuessSlot {
  readonly index: number;
  readonly record: GuessRecord | null;
}

@Component({
  selector: 'app-guess-list',
  template: `
    <section aria-label="Guess history" class="flex flex-col gap-2.5">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold text-parchment">Attempts</h2>
        <span class="text-xs text-mist">{{ guesses().length }} of {{ maxAttempts() }} used</span>
      </div>

      <ol class="flex flex-col gap-2">
        @for (slot of slots(); track slot.index) {
          @if (slot.record; as record) {
            <li
              class="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors"
              [class]="
                record.isCorrect
                  ? 'border-win-border/75 bg-win-bg text-win-text'
                  : 'border-loss-border/65 bg-loss-bg/85 text-parchment'
              "
            >
              <div class="flex min-w-0 items-center gap-3">
                <span
                  class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-semibold"
                  [class]="
                    record.isCorrect
                      ? 'border-win-border bg-win-bg text-win-text'
                      : 'border-loss-border/80 bg-obsidian/50 text-loss-text'
                  "
                >
                  {{ record.attemptNumber }}
                </span>
                <span class="truncate font-medium">{{ displayNameFor(record) }}</span>
              </div>

              <span
                class="shrink-0 text-xs font-semibold"
                [class]="record.isCorrect ? 'text-win-text' : 'text-loss-text'"
              >
                {{ record.isCorrect ? 'Correct' : 'Wrong' }}
              </span>
            </li>
          } @else {
            <li
              class="flex items-center gap-3 rounded-xl border border-dashed border-slate-line/70 bg-obsidian/35 px-3.5 py-2.5 text-sm text-mist/55"
            >
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-line/60 text-xs"
              >
                {{ slot.index + 1 }}
              </span>
              <span>Empty attempt</span>
            </li>
          }
        }
      </ol>
    </section>
  `,
})
export class GuessList {
  readonly guesses = input.required<readonly GuessRecord[]>();
  readonly maxAttempts = input<number>(6);
  readonly duplicateNames = input.required<ReadonlySet<string>>();

  protected readonly slots = computed<GuessSlot[]>(() => {
    const records = this.guesses();
    const total = this.maxAttempts();
    return Array.from({ length: total }, (_, index) => ({
      index,
      record: records[index] ?? null,
    }));
  });

  protected displayNameFor(record: GuessRecord): string {
    return formatCardDisplayName(record.card, this.duplicateNames());
  }
}
