import { ZOOM_LEVELS } from './constants';
import { computeCropWindow, getZoomForRound, toCssCropTransform } from './crop-math';

describe('crop-math', () => {
  describe('getZoomForRound', () => {
    it('follows the configured monotonically decreasing zoom schedule while playing', () => {
      const zooms = ZOOM_LEVELS.map((_, i) => getZoomForRound(i, 'playing'));
      expect(zooms).toEqual([...ZOOM_LEVELS]);

      for (let i = 1; i < zooms.length; i++) {
        expect(zooms[i]!).toBeLessThan(zooms[i - 1]!);
      }
    });

    it('clamps out-of-range wrong guess counts safely', () => {
      expect(getZoomForRound(-3, 'playing')).toBe(ZOOM_LEVELS[0]);
      expect(getZoomForRound(99, 'playing')).toBe(ZOOM_LEVELS[ZOOM_LEVELS.length - 1]);
    });

    it('returns full portrait zoom (1.0) once the round ends', () => {
      expect(getZoomForRound(0, 'won')).toBe(1);
      expect(getZoomForRound(5, 'lost')).toBe(1);
    });
  });

  describe('computeCropWindow', () => {
    it('clamps viewport inside [0, 1] at extreme corners across all zoom levels', () => {
      const corners = [
        { cx: 0, cy: 0 },
        { cx: 1, cy: 0 },
        { cx: 0, cy: 1 },
        { cx: 1, cy: 1 },
        { cx: 0.25, cy: 0.75 },
        { cx: 0.75, cy: 0.25 },
      ];

      for (const focus of corners) {
        for (const zoom of [...ZOOM_LEVELS, 1]) {
          const win = computeCropWindow(focus, zoom);

          expect(win.left).toBeGreaterThanOrEqual(0);
          expect(win.top).toBeGreaterThanOrEqual(0);
          expect(win.left + win.width).toBeLessThanOrEqual(1.000001);
          expect(win.top + win.height).toBeLessThanOrEqual(1.000001);
        }
      }
    });

    it('produces full frame window at zoom 1', () => {
      const win = computeCropWindow({ cx: 0.75, cy: 0.25 }, 1);

      expect(win.left).toBe(0);
      expect(win.top).toBe(0);
      expect(win.width).toBe(1);
      expect(win.height).toBe(1);
      expect(toCssCropTransform(win)).toBe('scale(1) translate(0.0000%, 0.0000%)');
    });

    it('centers on focus when space permits', () => {
      const win = computeCropWindow({ cx: 0.5, cy: 0.5 }, 4);

      expect(win.width).toBeCloseTo(0.25);
      expect(win.height).toBeCloseTo(0.25);
      expect(win.left).toBeCloseTo(0.375);
      expect(win.top).toBeCloseTo(0.375);
      expect(toCssCropTransform(win)).toBe('scale(4) translate(-37.5000%, -37.5000%)');
    });
  });
});
