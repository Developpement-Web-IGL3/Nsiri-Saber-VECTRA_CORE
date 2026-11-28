import { Routes } from "@angular/router";
import { authGuard } from "./core/auth/auth.guard";

export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "overview" },
  { path: "login", loadComponent: () => import("./pages/login-page").then((module) => module.LoginPage) },
  {
    path: "overview",
    canActivate: [authGuard],
    loadComponent: () => import("./pages/overview-page").then((module) => module.OverviewPage),
  },
  { path: "**", redirectTo: "overview" },
];
