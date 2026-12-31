import endpoints from './endpoints.config.ts';
import type { Card, CardColor, CardType, CardRarity } from '../src/app/data/card.model.ts';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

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

const rawCardsList : RawApiCard[] = await syncCards();
rawCardsList.filter((c) => !c.image_url).forEach(c => console.log('Missing image for card:', c.id));
const setofCards = [...new Set(rawCardsList.map(c => c.type_key))];
const colors = [...new Set(rawCardsList.map(c => c.color))];
console.log('Deck size:', rawCardsList.length);
console.log('Colors:', colors);
console.log('Types:  ', setofCards)
console.log('Rarities:', [...new Set(rawCardsList.map(c => c.rarity_key))]);

const playableCards = getPlayableCards(rawCardsList);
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

const syncedEntries = rawCardsList
  .map((raw) => {
    const card = toCard(raw);
    if (!card || !raw.image_url || !raw.image_url_card) {
      return null;
    }
    return {
      card,
      portraitUrl: raw.image_url,
      fullCardUrl: raw.image_url_card,
    };
  })
  .filter((entry) => entry !== null);

const normalizedCards = syncedEntries.map((entry) => entry.card);
console.log('Normalized cards:', normalizedCards.length);
await mkdir('public/data', { recursive: true });
await writeFile('public/data/cards.json', JSON.stringify(normalizedCards, null, 2));

function resolveAssetUrl(assetUrl: string): string {
  return new URL(assetUrl, endpoints.spireCodexBaseApi).toString();
}

async function downloadImage(url: string, destPath: string): Promise<'downloaded' | 'skipped'> {
  if (existsSync(destPath)) {
    return 'skipped';
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download image (${response.status} ${response.statusText}) from ${url}`);
  }
  const buffer = await response.arrayBuffer();
  await writeFile(destPath, Buffer.from(buffer));
  return 'downloaded';
}

const limitArg = process.argv.find((arg) => arg.startsWith('--limit='));
const limitValue = limitArg ? Number.parseInt(limitArg.slice('--limit='.length), 10) : NaN;
const entriesToDownload =
  Number.isInteger(limitValue) && limitValue > 0 ? syncedEntries.slice(0, limitValue) : syncedEntries;

await mkdir('public/assets/cards/portrait', { recursive: true });
await mkdir('public/assets/cards/full', { recursive: true });

const BATCH_SIZE = 6;
let downloaded = 0;
let skipped = 0;

for (let i = 0; i < entriesToDownload.length; i += BATCH_SIZE) {
  const batch = entriesToDownload.slice(i, i + BATCH_SIZE);
  const results = await Promise.all(
    batch.flatMap((entry) => [
      downloadImage(resolveAssetUrl(entry.portraitUrl), `public/${entry.card.imagePath}`),
      downloadImage(resolveAssetUrl(entry.fullCardUrl), `public/${entry.card.cardImagePath}`),
    ])
  );
  for (const result of results) {
    if (result === 'downloaded') {
      downloaded++;
    } else {
      skipped++;
    }
  }
}

console.log(`Images synced — downloaded: ${downloaded}, skipped: ${skipped} (for ${entriesToDownload.length} cards)`);

