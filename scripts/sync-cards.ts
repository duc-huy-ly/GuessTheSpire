import endpoints from './endpoints.config.ts';

interface RawApiCard {
  id: string;
  name: string;
  color: string;
  type_key: string;
  rarity_key: string;
  image_url: string | null;
}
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
    const fetchedCards = await response.json();
    return fetchedCards;
  }
  catch (error) {
    console.error('Failed to sync cards', error)
    throw error;
  }
}

const cards = await syncCards();
cards.filter( (c) => !c.image_url).forEach(c => console.log('Missing image for card:', c.id));
const setofCards = [...new Set(cards.map(c => c.type_key))];
const colors = [...new Set(cards.map(c => c.color))];
console.log('Deck size:', cards.length);
console.log('Colors:', colors);
console.log('Types:  ', setofCards)
console.log('Rarities:', [...new Set(cards.map(c => c.rarity_key))]);
