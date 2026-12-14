import { Routes } from '@angular/router';

export const stockRoutes: Routes = [
  {
    path: 'stock-details',
    loadComponent: () =>
      import('./stock/stock.component').then((m) => m.StockComponent),
  },

  {
    path: 'stock-ledger',
    loadComponent: () =>
      import('./stock-ledger/stock-ledger.component').then(
        (m) => m.StockLedgerComponent,
      ),
  },
  {
    path: 'stock-out',
    loadComponent: () =>
      import('./stock-out/stock-out.component').then(
        (m) => m.StockOutComponent,
      ),
  },
];
