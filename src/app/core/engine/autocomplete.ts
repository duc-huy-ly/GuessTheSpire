import type { Card, CardColor } from '../../data/card.model';

const COLOR_LABELS: Readonly<Record<CardColor, string>> = {
  ironclad: 'Ironclad',
  silent: 'Silent',
  defect: 'Defect',
  necrobinder: 'Necrobinder',
  regent: 'Regent',
  colorless: 'Colorless',
  curse: 'Curse',
};

export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function getDuplicateNameSet(cards: readonly Card[]): ReadonlySet<string> {
  const counts = new Map<string, number>();
  for (const card of cards) {
    const key = card.name.trim().toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const duplicates = new Set<string>();
  for (const [name, count] of counts) {
    if (count > 1) {
      duplicates.add(name);
    }
  }
  return duplicates;
}

export function formatCardColorLabel(color: CardColor): string {
  return COLOR_LABELS[color];
}

export function formatCardDisplayName(
  card: Card,
  duplicateNames: ReadonlySet<string>,
): string {
  if (duplicateNames.has(card.name.trim().toLowerCase())) {
    return `${card.name} (${formatCardColorLabel(card.color)})`;
  }
  return card.name;
}

function getMatchRank(
  normalizedDisplayName: string,
  normalizedName: string,
  normalizedQuery: string,
): number | null {
  if (normalizedDisplayName === normalizedQuery || normalizedName === normalizedQuery) {
    return 0;
  }
  if (
    normalizedDisplayName.startsWith(normalizedQuery) ||
    normalizedName.startsWith(normalizedQuery)
  ) {
    return 1;
  }
  const wordBoundaryPrefix = ` ${normalizedQuery}`;
  if (
    normalizedDisplayName.includes(wordBoundaryPrefix) ||
    normalizedName.includes(wordBoundaryPrefix)
  ) {
    return 2;
  }
  if (
    normalizedDisplayName.includes(normalizedQuery) ||
    normalizedName.includes(normalizedQuery)
  ) {
    return 3;
  }
  return null;
}

export function filterCardSuggestions(
  cards: readonly Card[],
  query: string,
  guessedIds: ReadonlySet<string>,
  duplicateNames: ReadonlySet<string>,
  limit: number = 12,
): Card[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return [];
  }

  const matches: Array<{ card: Card; displayName: string; rank: number }> = [];

  for (const card of cards) {
    if (guessedIds.has(card.id)) {
      continue;
    }

    const displayName = formatCardDisplayName(card, duplicateNames);
    const rank = getMatchRank(
      normalizeSearchText(displayName),
      normalizeSearchText(card.name),
      normalizedQuery,
    );

    if (rank !== null) {
      matches.push({ card, displayName, rank });
    }
  }

  matches.sort((a, b) => {
    if (a.rank !== b.rank) {
      return a.rank - b.rank;
    }
    return a.displayName.localeCompare(b.displayName);
  });

  return matches.slice(0, limit).map((entry) => entry.card);
}

/**
 * Resolves a query strictly against normalized displayName among unguessed cards.
 * Ambiguous bare duplicate names (e.g. "Strike") return null so the player must
 * pick a specific character variant (e.g. "Strike (Ironclad)").
 */
export function findExactCardMatch(
  cards: readonly Card[],
  query: string,
  guessedIds: ReadonlySet<string>,
  duplicateNames: ReadonlySet<string>,
): Card | null {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return null;
  }

  const exactMatches = cards.filter((card) => {
    if (guessedIds.has(card.id)) {
      return false;
    }
    const displayName = formatCardDisplayName(card, duplicateNames);
    return normalizeSearchText(displayName) === normalizedQuery;
  });

  return exactMatches.length === 1 ? exactMatches[0]! : null;
}
