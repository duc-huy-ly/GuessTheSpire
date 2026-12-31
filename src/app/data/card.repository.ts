import { Service } from '@angular/core';
import { httpResource } from '@angular/common/http';
import type { Card } from './card.model';

@Service()
export class CardRepository {
  readonly cards = httpResource<Card[]>(() => 'data/cards.json', {
    defaultValue: [],
  });
}
