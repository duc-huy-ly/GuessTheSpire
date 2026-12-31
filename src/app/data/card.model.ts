
export type CardRarity = 'basic' | 'common' | 'uncommon' | 'rare' | 'ancient' | 'status' | 'quest' | 'curse';
export type CardType = 'attack' | 'skill' | 'power' | 'status' | 'curse';
export type CardColor =
  | 'ironclad'
  | 'silent'
  | 'defect'
  | 'necrobinder'
  | 'regent'
  | 'colorless'
  | 'curse';

export interface Card {
  id: string;
  name: string;
  description: string;
  color: CardColor;
  type: CardType;
  rarity: CardRarity;
  cost: number | null | 'X';
  imagePath: string; // without the card frame
  cardImagePath: string; // fully rendered card
}
