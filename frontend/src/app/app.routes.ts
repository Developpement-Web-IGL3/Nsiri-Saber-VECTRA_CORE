import { Routes } from '@angular/router';
import { adminGuard } from './core/auth/admin.guard';
import { companyRoleGuard } from './core/auth/company-role.guard';
import { unsavedChangesGuard } from './core/auth/unsaved-changes.guard';
import { tenantGuard } from './core/auth/tenant.guard';
import { taskRoleGuard } from './core/auth/task-role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login-page/login-page').then((module) => module.LoginPage),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin-page/admin-page').then((module) => module.AdminPage),
  },
  {
    path: 'taches',
    canActivate: [tenantGuard, taskRoleGuard],
    loadComponent: () => import('./pages/tasks-page/tasks-page').then((module) => module.TasksPage),
  },
  {
    path: 'equipe/acces',
    canActivate: [companyRoleGuard],
    loadComponent: () =>
      import('./pages/team-approvals-page/team-approvals-page').then(
        (module) => module.TeamApprovalsPage,
      ),
  },
  {
    path: 'ressources',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/resources-page/resources-page').then((module) => module.ResourcesPage),
  },
  {
    path: 'messagerie',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/messages-page/messages-page').then((module) => module.MessagesPage),
  },
  {
    path: 'pays',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/countries-page/countries-page').then((module) => module.CountriesPage),
  },
  {
    path: 'entrepots',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/warehouses-page/warehouses-page').then((module) => module.WarehousesPage),
  },
  {
    path: 'entrepots/:warehouseId',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/warehouse-detail-page/warehouse-detail-page').then(
        (module) => module.WarehouseDetailPage,
      ),
  },
  {
    path: 'entrepots/:warehouseId/expeditions',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/shipments-page/shipments-page').then((module) => module.ShipmentsPage),
  },
  {
    path: 'expeditions',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/shipments-page/shipments-page').then((module) => module.ShipmentsPage),
  },
  {
    path: 'expeditions/nouveau',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/shipment-form-page/shipment-form-page').then(
        (module) => module.ShipmentFormPage,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'expeditions/:id/modifier',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/shipment-form-page/shipment-form-page').then(
        (module) => module.ShipmentFormPage,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'expeditions/:id',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/shipment-detail-page/shipment-detail-page').then(
        (module) => module.ShipmentDetailPage,
      ),
  },
  {
    path: 'pays/:paysId/entrepots',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/warehouses-page/warehouses-page').then((module) => module.WarehousesPage),
  },
  {
    path: 'pays/:paysId/entrepots/nouveau',
    canActivate: [companyRoleGuard],
    loadComponent: () =>
      import('./pages/warehouse-form-page/warehouse-form-page').then(
        (module) => module.WarehouseFormPage,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'pays/:paysId/entrepots/:warehouseId/modifier',
    canActivate: [companyRoleGuard],
    loadComponent: () =>
      import('./pages/warehouse-form-page/warehouse-form-page').then(
        (module) => module.WarehouseFormPage,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'pays/nouveau',
    canActivate: [companyRoleGuard],
    loadComponent: () =>
      import('./pages/country-form-page/country-form-page').then(
        (module) => module.CountryFormPage,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'pays/:paysId/modifier',
    canActivate: [companyRoleGuard],
    loadComponent: () =>
      import('./pages/country-form-page/country-form-page').then(
        (module) => module.CountryFormPage,
      ),
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'overview',
    canActivate: [tenantGuard],
    loadComponent: () =>
      import('./pages/overview-page/overview-page').then((module) => module.OverviewPage),
  },
  { path: '**', redirectTo: 'overview' },
];
