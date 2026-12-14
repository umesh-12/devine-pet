import { Routes } from '@angular/router';

export const productRoutes: Routes = [
  // note lazy loading
  {
    path: 'products',
    loadComponent: () =>
      import('./products/products.component').then((m) => m.ProductsComponent),
  },
  {
    path: 'category',
    loadComponent: () =>
      import('./category/category.component').then((m) => m.CategoryComponent),
  },
  {
    path: 'product-type',
    loadComponent: () =>
      import('./product-type/product-type.component').then(
        (m) => m.ProductTypeComponent,
      ),
  },

  {
    path: 'product-batch',
    loadComponent: () =>
      import('./product-batch/product-batch.component').then(
        (m) => m.ProductBatchComponent,
      ),
  },
  {
    path: 'product-review',
    loadComponent: () =>
      import('./product-review/product-review.component').then(
        (m) => m.ProductReviewComponent,
      ),
  },
  {
    path: 'product-brand',
    loadComponent: () =>
      import('./brand/brand.component').then((m) => m.BrandComponent),
  },
  {
    path: 'product-unit',
    loadComponent: () =>
      import('./unit/unit.component').then((m) => m.UnitComponent),
  },
];
