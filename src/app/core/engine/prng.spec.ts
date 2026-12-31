import { createMulberry32, getLocalDateKey, hashStringToSeed } from './prng';

describe('prng', () => {
  describe('hashStringToSeed', () => {
    it('returns deterministic unsigned 32-bit integers', () => {
      const a = hashStringToSeed('2026-12-31:gts-v1');
      const b = hashStringToSeed('2026-12-31:gts-v1');
      const c = hashStringToSeed('2027-01-01:gts-v1');

      expect(a).toBe(b);
      expect(a).not.toBe(c);
      expect(Number.isInteger(a)).toBe(true);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThanOrEqual(0xffffffff);
    });
  });

  describe('createMulberry32', () => {
    it('generates identical sequences for identical seeds inside [0, 1)', () => {
      const rngA = createMulberry32(123456);
      const rngB = createMulberry32(123456);

      const seqA = Array.from({ length: 10 }, () => rngA());
      const seqB = Array.from({ length: 10 }, () => rngB());

      expect(seqA).toEqual(seqB);
      for (const value of seqA) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(1);
      }
    });

    it('generates different sequences for different seeds', () => {
      const rngA = createMulberry32(1);
      const rngB = createMulberry32(2);

      expect(rngA()).not.toBe(rngB());
    });
  });

  describe('getLocalDateKey', () => {
    it('formats local calendar components with zero padding instead of UTC ISO string', () => {
      const earlyLocalMorning = new Date(2026, 0, 5, 0, 15, 0);
      expect(getLocalDateKey(earlyLocalMorning)).toBe('2026-01-05');

      const lateLocalNight = new Date(2026, 11, 31, 23, 59, 59);
      expect(getLocalDateKey(lateLocalNight)).toBe('2026-12-31');
    });
  });
});
