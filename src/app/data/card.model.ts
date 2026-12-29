
export interface Card {
  id: string;        // Stable unique slug/key (never rely solely on array index)
  name: string;      // Display name used in autocomplete & reveal
  description: string;
  character: Color; // e.g. 'ironclad' | 'silent' | 'defect' | 'necrobinder' | 'regent' | 'colorless'
  type: CardType;        // e.g. 'attack' | 'skill' | 'power' | 'status' | 'curse'
  rarity: Rarity;    // e.g. 'common' | 'uncommon' | 'rare'
  cost: number | null | 'X'; // Energy cost (null for unplayable or X-cost handled explicitly if needed)
  imagePath: string; // Relative path under public/, e.g. 'assets/cards/bash.webp'
  cardImagePath: string; // fully rendered card
}

export enum Rarity {
  Basic = 'basic',
  Common = 'common',
  Uncommon = 'uncommon',
  Rare = 'rare',
}

export enum CardType {
  Attack = 'attack',
  Skill = 'skill',
  Power = 'power',
  Status = 'status',
  Curse = 'curse'
}

export enum Color {
  Ironclad = 'ironclad',
  Silent = 'silent',
  Defect = 'defect',
  Necrobinder = 'necrobinder',
  Regent = 'regent',
  Colorless = 'colorless'
}
