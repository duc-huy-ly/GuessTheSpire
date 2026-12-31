import { ZOOM_LEVELS } from './constants';
import type { CropFocus } from './puzzle-selector';
import type { RoundStatus } from './game-state';

export interface CropWindow {
  readonly zoom: number;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly translateXPercent: number;
  readonly translateYPercent: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getZoomForRound(wrongGuesses: number, status: RoundStatus): number {
  if (status !== 'playing') {
    return 1;
  }
  const index = clamp(Math.floor(wrongGuesses), 0, ZOOM_LEVELS.length - 1);
  return ZOOM_LEVELS[index]!;
}

/**
 * Computes a clamped normalized crop window inside [0, 1] x [0, 1] so no
 * blank frame gaps ever appear regardless of focus position or zoom level.
 */
export function computeCropWindow(focus: CropFocus, zoom: number): CropWindow {
  const safeZoom = Math.max(1, zoom);
  const cx = clamp(focus.cx, 0, 1);
  const cy = clamp(focus.cy, 0, 1);

  const width = 1 / safeZoom;
  const height = 1 / safeZoom;
  const left = clamp(cx - width / 2, 0, 1 - width);
  const top = clamp(cy - height / 2, 0, 1 - height);

  return {
    zoom: safeZoom,
    left,
    top,
    width,
    height,
    translateXPercent: -left * 100,
    translateYPercent: -top * 100,
  };
}

/**
 * Generates a CSS transform string intended for use with `transform-origin: 0 0`
 * on a 100% x 100% image inside an overflow-hidden container matching the portrait aspect ratio.
 */
export function toCssCropTransform(window: CropWindow): string {
  const x = Object.is(window.translateXPercent, -0) ? 0 : window.translateXPercent;
  const y = Object.is(window.translateYPercent, -0) ? 0 : window.translateYPercent;
  return `scale(${window.zoom}) translate(${x.toFixed(4)}%, ${y.toFixed(4)}%)`;
}
