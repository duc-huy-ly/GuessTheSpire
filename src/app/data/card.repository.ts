import { Injectable } from '@angular/core';
import { httpResource } from '@angular/common/http';
import type { Card } from './card.model';

@Injectable({ providedIn: 'root' })
export class CardRepository {
  readonly cards = httpResource<Card[]>(() => 'data/cards.json', {
    defaultValue: [],
  });
}
