import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'daily',
  },
  {
    path: 'daily',
    data: { mode: 'daily' },
    loadComponent: () =>
      import('./features/cropped-card/cropped-card-page').then((m) => m.CroppedCardPage),
  },
  {
    path: 'unlimited',
    data: { mode: 'unlimited' },
    loadComponent: () =>
      import('./features/cropped-card/cropped-card-page').then((m) => m.CroppedCardPage),
  },
  {
    path: '**',
    redirectTo: 'daily',
  },
];
