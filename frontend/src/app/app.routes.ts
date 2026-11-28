import { Routes } from "@angular/router";
import { authGuard } from "./core/auth/auth.guard";
import { adminGuard } from "./core/auth/admin.guard";
import { companyRoleGuard } from "./core/auth/company-role.guard";
import { unsavedChangesGuard } from "./core/auth/unsaved-changes.guard";
import { tenantGuard } from "./core/auth/tenant.guard";

export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "overview" },
  { path: "login", loadComponent: () => import("./pages/login-page").then((module) => module.LoginPage) },
  { path: "admin", canActivate: [adminGuard], loadComponent: () => import("./pages/admin-page").then((module) => module.AdminPage) },
  { path: "pays", canActivate: [tenantGuard], loadComponent: () => import("./pages/countries-page").then((module) => module.CountriesPage) },
  { path: "pays/nouveau", canActivate: [companyRoleGuard], loadComponent: () => import("./pages/country-form-page").then((module) => module.CountryFormPage), canDeactivate: [unsavedChangesGuard] },
  { path: "pays/:paysId/modifier", canActivate: [companyRoleGuard], loadComponent: () => import("./pages/country-form-page").then((module) => module.CountryFormPage), canDeactivate: [unsavedChangesGuard] },
  {
    path: "overview",
    canActivate: [authGuard],
    loadComponent: () => import("./pages/overview-page").then((module) => module.OverviewPage),
  },
  { path: "**", redirectTo: "overview" },
];
