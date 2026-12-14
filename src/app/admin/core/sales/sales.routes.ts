import { Routes } from '@angular/router';

export const saleRoutes: Routes = [
  { path: '', redirectTo: 'sales-return', pathMatch: 'full' },
  {
    path: 'sales-return',
    loadComponent: () =>
      import('./sales-return/sales-return.component').then(
        (m) => m.SalesReturnComponent,
      ),
  },
  {
    path: 'sales-return-list',
    loadComponent: () =>
      import('./sales-return-list/sales-return-list.component').then(
        (m) => m.SalesReturnListComponent,
      ),
  },
];
