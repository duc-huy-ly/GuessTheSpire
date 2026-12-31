import type { Card } from '../../data/card.model';
import { SAFE_CROP_MAX, SAFE_CROP_MIN } from './constants';
import { selectDailyPuzzle, selectRandomPuzzle } from './puzzle-selector';

const SAMPLE_CARDS: readonly Card[] = [
  {
    id: 'BASH',
    name: 'Bash',
    description: 'Deal 8 damage.',
    color: 'ironclad',
    type: 'attack',
    rarity: 'basic',
    cost: 2,
    imagePath: 'assets/cards/portrait/bash.webp',
    cardImagePath: 'assets/cards/full/bash.webp',
  },
  {
    id: 'NEUTRALIZE',
    name: 'Neutralize',
    description: 'Deal 3 damage.',
    color: 'silent',
    type: 'attack',
    rarity: 'basic',
    cost: 0,
    imagePath: 'assets/cards/portrait/neutralize.webp',
    cardImagePath: 'assets/cards/full/neutralize.webp',
  },
  {
    id: 'ZAP',
    name: 'Zap',
    description: 'Channel 1 Lightning.',
    color: 'defect',
    type: 'skill',
    rarity: 'basic',
    cost: 1,
    imagePath: 'assets/cards/portrait/zap.webp',
    cardImagePath: 'assets/cards/full/zap.webp',
  },
];

describe('puzzle-selector', () => {
  describe('selectDailyPuzzle', () => {
    it('throws when the card pool is empty', () => {
      expect(() => selectDailyPuzzle([], '2026-12-31')).toThrow();
    });

    it('returns identical card and focus for the same date key', () => {
      const first = selectDailyPuzzle(SAMPLE_CARDS, '2026-12-31', 'gts-v1');
      const second = selectDailyPuzzle(SAMPLE_CARDS, '2026-12-31', 'gts-v1');

      expect(first).toEqual(second);
      expect(first.dateKey).toBe('2026-12-31');
    });

    it('constrains crop focus inside the safe inner region', () => {
      for (let day = 1; day <= 30; day++) {
        const key = `2026-06-${String(day).padStart(2, '0')}`;
        const selection = selectDailyPuzzle(SAMPLE_CARDS, key);

        expect(selection.focus.cx).toBeGreaterThanOrEqual(SAFE_CROP_MIN);
        expect(selection.focus.cx).toBeLessThanOrEqual(SAFE_CROP_MAX);
        expect(selection.focus.cy).toBeGreaterThanOrEqual(SAFE_CROP_MIN);
        expect(selection.focus.cy).toBeLessThanOrEqual(SAFE_CROP_MAX);
      }
    });
  });

  describe('selectRandomPuzzle', () => {
    it('throws when the card pool is empty', () => {
      expect(() => selectRandomPuzzle([])).toThrow();
    });

    it('excludes the previous card ID when multiple cards exist', () => {
      const selection = selectRandomPuzzle(SAMPLE_CARDS, 'BASH', () => 0);

      expect(selection.card.id).toBe('NEUTRALIZE');
      expect(selection.dateKey).toBeNull();
      expect(selection.focus.cx).toBe(SAFE_CROP_MIN);
      expect(selection.focus.cy).toBe(SAFE_CROP_MIN);
    });

    it('still returns the only card when excluding it leaves no alternatives', () => {
      const selection = selectRandomPuzzle([SAMPLE_CARDS[0]!], 'BASH', () => 0.5);

      expect(selection.card.id).toBe('BASH');
    });
  });
});
