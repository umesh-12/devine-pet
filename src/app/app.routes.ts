import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { ErrorPageComponent } from './pages/error-page/error-page.component';
import { LayoutComponent } from './admin/core/shared/components/layouts/layout/layout.component';
import { UserLayoutComponent } from './user-admin/core/shared/components/user-layout/user-layout.component';
import {
  adminAuthGuard,
  customerAuthGuard,
} from './shared-services/Authguard/auth.guard';

export const routes: Routes = [
  {
    path: '',
    children: [
      { path: '', component: HomeComponent },
      { path: 'home', component: HomeComponent },

      {
        path: 'login',
        loadComponent: () =>
          import('./user-admin/core/auth/login/login.component').then(
            (m) => m.LoginComponent,
          ),
      },

      {
        path: 'admin-login',
        loadComponent: () =>
          import('./admin/core/Auth/login/adminlogin/adminlogin/adminlogin.component').then(
            (m) => m.AdminloginComponent,
          ),
      },

      {
        path: 'register',
        loadComponent: () =>
          import('./user-admin/core/auth/register/register.component').then(
            (m) => m.RegisterComponent,
          ),
      },

      {
        path: 'about',
        loadComponent: () =>
          import('./pages/about/about.component').then((m) => m.AboutComponent),
      },

      {
        path: 'shop',
        loadChildren: () =>
          import('./pages/shop/shop.routes').then((m) => m.shopRoutes),
      },

      {
        path: 'blog',
        loadComponent: () =>
          import('./pages/blogs/blogs.component').then((m) => m.BlogsComponent),
      },

      // {
      //   path: 'blog-single/:id',
      //   loadComponent: () =>
      //     import('./pages/blog-single/blog-single.component').then(
      //       (m) => m.BlogSingleComponent
      //     ),
      // },

      {
        path: 'blog-single',
        loadComponent: () =>
          import('./pages/blog-single/blog-single.component').then(
            (m) => m.BlogSingleComponent,
          ),
      },

      {
        path: 'contact',
        loadComponent: () =>
          import('./pages/contact/contact.component').then(
            (m) => m.ContactComponent,
          ),
      },
      {
        path: 'privacy-policy',
        loadComponent: () =>
          import('./pages/privacy/privacy.component').then(
            (m) => m.PrivacyComponent,
          ),
      },

      {
        path: '',
        component: LayoutComponent,
        children: [
          {
            path: 'dashboard',
            loadComponent: () =>
              import('./admin/core/dashboard/dashboard.component').then(
                (m) => m.DashboardComponent,
              ),
            canActivate: [adminAuthGuard],
          },
          {
            path: 'company-detail',
            loadChildren: () =>
              import('./admin/core/company/company.routes').then(
                (m) => m.companyRoutes,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'products',
            loadChildren: () =>
              import('./admin/core/product/product.routes').then(
                (m) => m.productRoutes,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'pet-type',
            loadComponent: () =>
              import('./admin/core/pet-type/pet-type.component').then(
                (m) => m.PetTypeComponent,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'admin-orders',
            loadComponent: () =>
              import('./admin/core/orders/orders.component').then(
                (m) => m.OrdersComponent,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'sales',
            loadChildren: () =>
              import('./admin/core/sales/sales.routes').then(
                (m) => m.saleRoutes,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'invoice/:invoiceNo',
            loadComponent: () =>
              import('./admin/core/invoice/invoice.component').then(
                (m) => m.InvoiceComponent,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'appointment',
            loadComponent: () =>
              import('./admin/core/appointment/appointment.component').then(
                (m) => m.AppointmentComponent,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'stock',
            loadChildren: () =>
              import('./admin/core/stock/stock.routes').then(
                (m) => m.stockRoutes,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'promotion',
            loadComponent: () =>
              import('./admin/core/promotion/promotion.component').then(
                (m) => m.PromotionComponent,
              ),
            canActivate: [adminAuthGuard],
          },
          {
            path: 'AddPromotion',
            loadComponent: () =>
              import('./admin/core/add-promotion/add-promotion.component').then(
                (m) => m.AddPromotionComponent,
              ),
            canActivate: [adminAuthGuard],
          },

          {
            path: 'settings',
            loadChildren: () =>
              import('./admin/core/settings/settings.routes').then(
                (m) => m.settingsRoutes,
              ),
            canActivate: [adminAuthGuard],
          },
        ],
      },

      {
        path: '',
        component: UserLayoutComponent,
        children: [
          {
            path: 'account',
            loadComponent: () =>
              import('./user-admin/core/pages/account/accout.component').then(
                (m) => m.AccoutComponent,
              ),
            canActivate: [customerAuthGuard],
          },
          {
            path: 'orders',
            loadComponent: () =>
              import('./user-admin/core/pages/orders/orders.component').then(
                (m) => m.OrdersComponent,
              ),
            canActivate: [customerAuthGuard],
          },
          {
            path: 'myProfile',
            loadComponent: () =>
              import('./user-admin/core/pages/profile/profile.component').then(
                (m) => m.ProfileComponent,
              ),
            canActivate: [customerAuthGuard],
          },
        ],
      },

      { path: 'error', component: ErrorPageComponent }, // Define error page route
      { path: '**', redirectTo: 'error' }, // Wildcard route for 404 pages
    ],
  },
];
