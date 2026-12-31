import { TestBed } from '@angular/core/testing';
import type { Card } from '../../data/card.model';
import { getDuplicateNameSet } from '../../core/engine';
import { CardAutocomplete } from './card-autocomplete';

const CARDS: readonly Card[] = [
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
];

describe('CardAutocomplete', () => {
  const duplicateNames = getDuplicateNameSet(CARDS);

  async function setup(guessedIds: ReadonlySet<string> = new Set()) {
    const fixture = TestBed.createComponent(CardAutocomplete);
    const submitted: Card[] = [];
    fixture.componentInstance.cardSubmitted.subscribe((card) => submitted.push(card));
    fixture.componentRef.setInput('cards', CARDS);
    fixture.componentRef.setInput('guessedIds', guessedIds);
    fixture.componentRef.setInput('duplicateNames', duplicateNames);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    return { fixture, input, form, submitted };
  }

  async function typeQuery(
    input: HTMLInputElement,
    value: string,
    whenStable: () => Promise<void>,
  ) {
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardAutocomplete],
    }).compileComponents();
  });

  it('shows disambiguated Strike variants and supports ArrowDown + Enter selection', async () => {
    const { fixture, input, submitted } = await setup();

    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-expanded')).toBe('false');

    await typeQuery(input, 'strike', () => fixture.whenStable());

    expect(input.getAttribute('aria-expanded')).toBe('true');
    const options = Array.from(fixture.nativeElement.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(options).toHaveLength(2);
    expect(options[0]!.textContent).toContain('Strike (Ironclad)');
    expect(options[1]!.textContent).toContain('Strike (Silent)');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await fixture.whenStable();
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0]!.id);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();

    expect(submitted.map((c) => c.id)).toEqual(['STRIKE_IRONCLAD']);
    expect(input.value).toBe('');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the listbox on Escape', async () => {
    const { fixture, input } = await setup();

    await typeQuery(input, 'bash', () => fixture.whenStable());
    expect(input.getAttribute('aria-expanded')).toBe('true');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('rejects ambiguous bare duplicate names and empty submissions with inline errors', async () => {
    const { fixture, input, form, submitted } = await setup();

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Enter a card name',
    );

    await typeQuery(input, 'Strike', () => fixture.whenStable());
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(submitted).toEqual([]);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Multiple cards share this name',
    );
  });

  it('excludes already guessed cards from suggestions', async () => {
    const { fixture, input } = await setup(new Set(['STRIKE_IRONCLAD']));

    await typeQuery(input, 'strike', () => fixture.whenStable());
    const options = Array.from(fixture.nativeElement.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(options).toHaveLength(1);
    expect(options[0]!.textContent).toContain('Strike (Silent)');
  });
});
