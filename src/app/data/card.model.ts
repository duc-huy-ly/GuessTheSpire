
export type CardRarity = 'Basic' | 'Common' | 'Uncommon' | 'Rare';
export type CardType = 'Attack' | 'Skill' | 'Power' | 'Status' | 'Curse';
export type CardColor = 'ironclad' | 'silent' | 'defect' | 'necrobinder' | 'regent' | 'colorless' | 'none';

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
