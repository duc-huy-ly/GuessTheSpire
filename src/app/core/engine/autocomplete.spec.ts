import type { Card } from '../../data/card.model';
import {
  filterCardSuggestions,
  findExactCardMatch,
  formatCardDisplayName,
  getDuplicateNameSet,
  normalizeSearchText,
} from './autocomplete';

const DECK: readonly Card[] = [
  {
    id: 'STRIKE_IRONCLAD',
    name: 'Strike',
    description: 'Deal 6 damage.',
    color: 'ironclad',
    type: 'attack',
    rarity: 'basic',
    cost: 1,
    imagePath: 'assets/cards/portrait/strike_ironclad.webp',
    cardImagePath: 'assets/cards/full/strike_ironclad.webp',
  },
  {
    id: 'STRIKE_SILENT',
    name: 'Strike',
    description: 'Deal 6 damage.',
    color: 'silent',
    type: 'attack',
    rarity: 'basic',
    cost: 1,
    imagePath: 'assets/cards/portrait/strike_silent.webp',
    cardImagePath: 'assets/cards/full/strike_silent.webp',
  },
  {
    id: 'WELL_LAID_PLANS',
    name: 'Well-Laid Plans',
    description: 'Retain up to 1 card.',
    color: 'silent',
    type: 'power',
    rarity: 'uncommon',
    cost: 1,
    imagePath: 'assets/cards/portrait/well_laid_plans.webp',
    cardImagePath: 'assets/cards/full/well_laid_plans.webp',
  },
  {
    id: 'POMMEL_STRIKE',
    name: 'Pommel Strike',
    description: 'Deal 9 damage.',
    color: 'ironclad',
    type: 'attack',
    rarity: 'common',
    cost: 1,
    imagePath: 'assets/cards/portrait/pommel_strike.webp',
    cardImagePath: 'assets/cards/full/pommel_strike.webp',
  },
  {
    id: 'MASTER_OF_STRATEGY',
    name: "Master's Strategy",
    description: 'Draw 3 cards.',
    color: 'colorless',
    type: 'skill',
    rarity: 'rare',
    cost: 0,
    imagePath: 'assets/cards/portrait/master.webp',
    cardImagePath: 'assets/cards/full/master.webp',
  },
];

describe('autocomplete', () => {
  const duplicateNames = getDuplicateNameSet(DECK);

  it('normalizes casing, apostrophes, hyphens, and extra spaces', () => {
    expect(normalizeSearchText("  Well-Laid   Plans! ")).toBe('well laid plans');
    expect(normalizeSearchText("Master's  Strategy")).toBe('masters strategy');
  });

  it('detects duplicate card names and disambiguates display labels with character color', () => {
    expect(duplicateNames.has('strike')).toBe(true);
    expect(duplicateNames.has('pommel strike')).toBe(false);

    expect(formatCardDisplayName(DECK[0]!, duplicateNames)).toBe('Strike (Ironclad)');
    expect(formatCardDisplayName(DECK[1]!, duplicateNames)).toBe('Strike (Silent)');
    expect(formatCardDisplayName(DECK[3]!, duplicateNames)).toBe('Pommel Strike');
  });

  it('returns empty list for blank or punctuation-only queries', () => {
    expect(filterCardSuggestions(DECK, '   ', new Set(), duplicateNames)).toEqual([]);
    expect(filterCardSuggestions(DECK, '---', new Set(), duplicateNames)).toEqual([]);
  });

  it('ranks exact and prefix matches before word-boundary matches and excludes guessed IDs', () => {
    const results = filterCardSuggestions(
      DECK,
      'strike',
      new Set(['STRIKE_SILENT']),
      duplicateNames,
    );

    expect(results.map((c) => c.id)).toEqual(['STRIKE_IRONCLAD', 'POMMEL_STRIKE']);
  });

  it('matches hyphenated and apostrophe card names naturally', () => {
    const wellLaid = filterCardSuggestions(DECK, 'well laid', new Set(), duplicateNames);
    expect(wellLaid.map((c) => c.id)).toEqual(['WELL_LAID_PLANS']);

    const masters = filterCardSuggestions(DECK, 'masters strat', new Set(), duplicateNames);
    expect(masters.map((c) => c.id)).toEqual(['MASTER_OF_STRATEGY']);
  });

  it('rejects ambiguous bare duplicate names in exact matching but accepts disambiguated labels', () => {
    expect(findExactCardMatch(DECK, 'Strike', new Set(), duplicateNames)).toBeNull();

    const exact = findExactCardMatch(DECK, 'strike (ironclad)', new Set(), duplicateNames);
    expect(exact?.id).toBe('STRIKE_IRONCLAD');

    expect(
      findExactCardMatch(DECK, 'Strike (Ironclad)', new Set(['STRIKE_IRONCLAD']), duplicateNames),
    ).toBeNull();
  });
});
