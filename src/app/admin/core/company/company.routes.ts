import { Routes } from '@angular/router';


export const companyRoutes: Routes = [
    // note lazy loading
  {
    path: 'company',
    loadComponent: () =>
      import('./company/company.component').then(
        (m) => m.CompanyComponent
      ),
  },  
  {
    path: 'branch',
    loadComponent: () =>
      import('./branch/branch.component').then(
        (m) => m.BranchComponent
      ),
  },  



];
