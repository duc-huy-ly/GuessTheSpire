import { Service } from '@angular/core';

const DAILY_STORAGE_KEY = 'guessthespire:daily:v1';

export interface SavedDailyRound {
  readonly dateKey: string;
  readonly targetCardId: string;
  readonly guessedIds: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSavedDailyRound(value: unknown): value is SavedDailyRound {
  if (!isRecord(value)) {
    return false;
  }
  const dateKey = value['dateKey'];
  const targetCardId = value['targetCardId'];
  const guessedIds = value['guessedIds'];

  return (
    typeof dateKey === 'string' &&
    typeof targetCardId === 'string' &&
    Array.isArray(guessedIds) &&
    guessedIds.every((id) => typeof id === 'string')
  );
}

@Service()
export class DailyStorage {
  load(expectedDateKey: string, expectedTargetCardId: string): SavedDailyRound | null {
    try {
      const raw = globalThis.localStorage?.getItem(DAILY_STORAGE_KEY);
      if (!raw) {
        return null;
      }

      const parsed: unknown = JSON.parse(raw);
      if (!isSavedDailyRound(parsed)) {
        this.clear();
        return null;
      }

      if (parsed.dateKey !== expectedDateKey || parsed.targetCardId !== expectedTargetCardId) {
        this.clear();
        return null;
      }

      return parsed;
    } catch {
      this.clear();
      return null;
    }
  }

  save(payload: SavedDailyRound): void {
    try {
      globalThis.localStorage?.setItem(DAILY_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage may be unavailable in private browsing or restricted contexts.
    }
  }

  clear(): void {
    try {
      globalThis.localStorage?.removeItem(DAILY_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup errors.
    }
  }
}
