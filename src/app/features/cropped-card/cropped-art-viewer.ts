import { Component, computed, input } from '@angular/core';
import {
  PORTRAIT_HEIGHT,
  PORTRAIT_WIDTH,
  toCssCropTransform,
  type CropWindow,
} from '../../core/engine';

@Component({
  selector: 'app-cropped-art-viewer',
  template: `
    <figure class="flex flex-col gap-3">
      <div
        class="brass-frame relative aspect-[25/19] w-full overflow-hidden rounded-2xl bg-slate-deep"
      >
        <img
          [src]="imagePath()"
          [alt]="imageAlt()"
          [attr.width]="portraitWidth"
          [attr.height]="portraitHeight"
          [style.transform]="transform()"
          draggable="false"
          class="block h-full w-full origin-top-left select-none object-fill transition-transform duration-500 ease-out will-change-transform motion-reduce:transition-none"
        />
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_32px_rgba(9,11,17,0.45)]"
        ></div>
      </div>

      <figcaption class="flex flex-wrap items-center justify-between gap-3 px-1">
        <span
          class="inline-flex items-center gap-2 rounded-lg border border-slate-line bg-slate-deep px-3 py-1.5 text-sm font-medium text-parchment"
        >
          <span
            aria-hidden="true"
            class="h-2 w-2 rounded-full"
            [class]="revealed() ? 'bg-win-border' : 'bg-gold-500'"
          ></span>
          {{ zoomLabel() }}
        </span>

        <div
          class="flex items-center gap-1.5"
          role="img"
          [attr.aria-label]="'Attempts used: ' + attemptCount() + ' of ' + maxAttempts()"
        >
          @for (slot of attemptSlots(); track slot) {
            <span
              class="h-2.5 w-6 rounded-full border transition-colors"
              [class]="
                slot < attemptCount()
                  ? revealed() && slot === attemptCount() - 1 && won()
                    ? 'border-win-border bg-win-border'
                    : 'border-loss-border bg-loss-border'
                  : 'border-slate-line bg-slate-deep'
              "
            ></span>
          }
        </div>
      </figcaption>
    </figure>
  `,
})
export class CroppedArtViewer {
  readonly imagePath = input.required<string>();
  readonly cropWindow = input.required<CropWindow>();
  readonly revealed = input.required<boolean>();
  readonly won = input<boolean>(false);
  readonly revealedCardName = input<string | null>(null);
  readonly attemptCount = input<number>(0);
  readonly maxAttempts = input<number>(6);

  protected readonly portraitWidth = PORTRAIT_WIDTH;
  protected readonly portraitHeight = PORTRAIT_HEIGHT;

  protected readonly transform = computed(() => toCssCropTransform(this.cropWindow()));

  protected readonly imageAlt = computed(() => {
    if (this.revealed()) {
      const name = this.revealedCardName();
      return name ? `Full portrait artwork for ${name}` : 'Full Slay the Spire 2 card portrait';
    }
    return 'Cropped Slay the Spire 2 card artwork to guess';
  });

  protected readonly zoomLabel = computed(() => {
    if (this.revealed()) {
      return 'Full artwork revealed';
    }
    const zoom = this.cropWindow().zoom;
    const formatted = Number.isInteger(zoom) ? `${zoom}.0` : String(zoom);
    return `Zoom ${formatted}×`;
  });

  protected readonly attemptSlots = computed(() =>
    Array.from({ length: this.maxAttempts() }, (_, index) => index),
  );
}
