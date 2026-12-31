export const MAX_ATTEMPTS = 6;
export const DATASET_VERSION_SALT = 'gts-v1';

/**
 * Monotonically decreasing zoom levels for wrong guesses 0..5.
 * Once a round ends (won or lost), the viewport reveals the full portrait (1.0x).
 */
export const ZOOM_LEVELS = [4.0, 3.2, 2.6, 2.1, 1.7, 1.35] as const;

export const SAFE_CROP_MIN = 0.25;
export const SAFE_CROP_MAX = 0.75;

export const PORTRAIT_WIDTH = 1000;
export const PORTRAIT_HEIGHT = 760;

export const FULL_CARD_WIDTH = 400;
export const FULL_CARD_HEIGHT = 520;
