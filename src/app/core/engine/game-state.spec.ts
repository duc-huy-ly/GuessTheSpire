import type { Card } from '../../data/card.model';
import { formatCardDescription } from './card-description';
import {
  createRoundState,
  getRemainingAttempts,
  getWrongGuessCount,
  rehydrateDailyRound,
  submitGuess,
} from './game-state';

function makeCard(id: string): Card {
  return {
    id,
    name: id,
    description: '[gold]Gain 1 Dexterity.[/gold]\nDraw 1 card.',
    color: 'silent',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    imagePath: `assets/cards/portrait/${id.toLowerCase()}.webp`,
    cardImagePath: `assets/cards/full/${id.toLowerCase()}.webp`,
  };
}

describe('game-state', () => {
  const cards = [
    makeCard('TARGET'),
    makeCard('W1'),
    makeCard('W2'),
    makeCard('W3'),
    makeCard('W4'),
    makeCard('W5'),
    makeCard('W6'),
  ];

  it('wins on the first attempt', () => {
    const start = createRoundState('daily', cards[0]!, { cx: 0.5, cy: 0.5 }, '2026-12-31');
    const result = submitGuess(start, cards[0]!);

    expect(result.accepted).toBe(true);
    expect(result.state.status).toBe('won');
    expect(result.state.guesses).toHaveLength(1);
    expect(getWrongGuessCount(result.state)).toBe(0);
    expect(getRemainingAttempts(result.state)).toBe(5);
  });

  it('wins on the sixth attempt', () => {
    let state = createRoundState('unlimited', cards[0]!, { cx: 0.4, cy: 0.6 });
    for (let i = 1; i <= 5; i++) {
      state = submitGuess(state, cards[i]!).state;
      expect(state.status).toBe('playing');
    }

    const final = submitGuess(state, cards[0]!);
    expect(final.accepted).toBe(true);
    expect(final.state.status).toBe('won');
    expect(getWrongGuessCount(final.state)).toBe(5);
  });

  it('loses after 6 wrong guesses and rejects further guesses', () => {
    let state = createRoundState('daily', cards[0]!, { cx: 0.4, cy: 0.6 }, '2026-12-31');
    for (let i = 1; i <= 6; i++) {
      state = submitGuess(state, cards[i]!).state;
    }

    expect(state.status).toBe('lost');
    expect(getWrongGuessCount(state)).toBe(6);
    expect(getRemainingAttempts(state)).toBe(0);

    const extra = submitGuess(state, cards[0]!);
    expect(extra.accepted).toBe(false);
    if (!extra.accepted) {
      expect(extra.reason).toBe('round-finished');
    }
  });

  it('rejects duplicate guesses and invalid cards', () => {
    const start = createRoundState('daily', cards[0]!, { cx: 0.5, cy: 0.5 }, '2026-12-31');

    const invalid = submitGuess(start, null);
    expect(invalid.accepted).toBe(false);
    if (!invalid.accepted) {
      expect(invalid.reason).toBe('invalid-card');
    }

    const first = submitGuess(start, cards[1]!);
    expect(first.accepted).toBe(true);

    const dup = submitGuess(first.state, cards[1]!);
    expect(dup.accepted).toBe(false);
    if (!dup.accepted) {
      expect(dup.reason).toBe('duplicate-guess');
    }
  });

  it('rehydrates daily guesses while skipping unknown card IDs', () => {
    const base = createRoundState('daily', cards[0]!, { cx: 0.5, cy: 0.5 }, '2026-12-31');
    const restored = rehydrateDailyRound(base, cards, ['W1', 'REMOVED_CARD', 'W2', 'W1']);

    expect(restored.guesses.map((g) => g.card.id)).toEqual(['W1', 'W2']);
    expect(restored.status).toBe('playing');
  });

  it('strips inline BBCode formatting tags from card descriptions', () => {
    expect(formatCardDescription('[gold]Gain 1 Dexterity.[/gold]\n[blue]Draw 2[/blue] cards.')).toBe(
      'Gain 1 Dexterity.\nDraw 2 cards.',
    );
  });
});
