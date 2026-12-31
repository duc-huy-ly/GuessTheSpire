import endpoints from './endpoints.config.ts';
import type { Card, CardColor, CardType, CardRarity } from '../src/app/data/card.model.ts';
import { mkdir, writeFile } from 'node:fs/promises';


interface RawApiCard {
  id: string;
  name: string;
  description: string;
  color: string;
  cost: number | null; // Energy cost (null for unplayable or X-cost handled explicitly if needed)
  is_x_cost: boolean;
  type_key: string;
  rarity_key: string;
  image_url: string | null;
  image_url_card: string | null;
}

const ALLOWED_COLORS = new Set(['silent', 'ironclad', 'defect', 'necrobinder', 'regent', 'colorless', 'curse']);
const ALLOWED_TYPES = new Set(['attack', 'skill', 'power', 'status', 'curse']);
const ALLOWED_RARITIES = new Set(['basic','common', 'uncommon', 'rare', 'ancient', 'status', 'quest', 'curse']);

async function syncCards(): Promise<RawApiCard[]> {
  try {
    const response = await fetch(`${endpoints.spireCodexBaseApi}/cards?lang=eng`, {
      headers: {
        'X-API-Key': endpoints.apiKey
      }
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch cards: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  }
  catch (error) {
    console.error('Failed to sync cards', error)
    throw error;
  }
}

function getPlayableCards(cards: RawApiCard[]): RawApiCard[] {
  return cards.filter(c => c.image_url !== null);
}

function getCardsFromColor(cards: RawApiCard[], color: string): RawApiCard[] {
  return cards.filter(c => c.color === color);
}

const cards = await syncCards();
cards.filter((c) => !c.image_url).forEach(c => console.log('Missing image for card:', c.id));
const setofCards = [...new Set(cards.map(c => c.type_key))];
const colors = [...new Set(cards.map(c => c.color))];
console.log('Deck size:', cards.length);
console.log('Colors:', colors);
console.log('Types:  ', setofCards)
console.log('Rarities:', [...new Set(cards.map(c => c.rarity_key))]);

const playableCards = getPlayableCards(cards);
const silentCards = getCardsFromColor(playableCards, 'silent');
const ironcladCards = getCardsFromColor(playableCards, 'ironclad');
const defectCards = getCardsFromColor(playableCards, 'defect');
const necrobinderCards = getCardsFromColor(playableCards, 'necrobinder');
const regentCards = getCardsFromColor(playableCards, 'regent');
const colorlessCards = getCardsFromColor(playableCards, 'colorless');
const curseCards = getCardsFromColor(playableCards, 'curse');

console.log('Ironclad cards:', ironcladCards.length);
console.log('Silent cards:', silentCards.length);
console.log('Defect cards:', defectCards.length);
console.log('Necrobinder cards:', necrobinderCards.length);
console.log('Regent cards:', regentCards.length);
console.log('Colorless cards:', colorlessCards.length);
console.log('Curse cards:', curseCards.length);

export function toCard(raw: RawApiCard): Card | null {
  if (!raw.image_url) {
    return null;
  }
  if (!ALLOWED_COLORS.has(raw.color.toLowerCase())) {
    return null;
  }
  if (!ALLOWED_TYPES.has(raw.type_key.toLowerCase())) {
    return null;
  }
  if (!ALLOWED_RARITIES.has(raw.rarity_key.toLowerCase())) {
    return null;
  }
  if (raw.image_url === null || raw.image_url_card === null) {
    return null;
  }
  const normalizedCost = raw.is_x_cost ? 'X' : (raw.cost !== null && raw.cost >= 0 ? raw.cost : null);
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    color: raw.color.toLowerCase() as CardColor,
    type: raw.type_key.toLowerCase() as CardType,
    rarity: raw.rarity_key.toLowerCase() as CardRarity,
    cost: normalizedCost,
    imagePath: `assets/cards/portrait/${raw.id.toLowerCase()}.webp`,
    cardImagePath: `assets/cards/full/${raw.id.toLowerCase()}.webp`
  };
}

// Try to make a card
const exampleCard = toCard(playableCards[0]);
console.log('Example card:', exampleCard);

const normalizedCards = cards.map(toCard).filter((card) => card !== null);
console.log('Normalized cards:', normalizedCards.length);
await mkdir('public/data', { recursive: true });
await writeFile('public/data/cards.json', JSON.stringify(normalizedCards, null, 2));
