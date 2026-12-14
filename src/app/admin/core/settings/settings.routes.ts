import { Routes } from '@angular/router';

export const settingsRoutes: Routes = [
  // note lazy loading
  {
    path: 'fiscal-year',
    loadComponent: () =>
      import('./fiscal-year/fiscal-year.component').then(
        (m) => m.FiscalYearComponent,
      ),
  },
  {
    path: 'prefix-suffix',
    loadComponent: () =>
      import('./prefix-suffix/prefix-suffix.component').then(
        (m) => m.PrefixSuffixComponent,
      ),
  },
];
