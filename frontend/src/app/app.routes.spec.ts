import { describe, expect, it } from 'vitest';
import { routes } from './app.routes';

interface RouteEntry {
  path: string;
  component: string | null;
  protected: boolean;
}

const routeCatalog: RouteEntry[] = [
  { path: '/', component: null, protected: false },
  { path: '/login', component: 'LoginPage', protected: false },
  { path: '/admin', component: 'AdminPage', protected: true },
  { path: '/taches', component: 'TasksPage', protected: true },
  { path: '/equipe/acces', component: 'TeamApprovalsPage', protected: true },
  { path: '/ressources', component: 'ResourcesPage', protected: true },
  { path: '/messagerie', component: 'MessagesPage', protected: true },
  { path: '/pays', component: 'CountriesPage', protected: true },
  { path: '/entrepots', component: 'WarehousesPage', protected: true },
  { path: '/entrepots/:warehouseId', component: 'WarehouseDetailPage', protected: true },
  { path: '/entrepots/:warehouseId/expeditions', component: 'ShipmentsPage', protected: true },
  { path: '/expeditions', component: 'ShipmentsPage', protected: true },
  { path: '/expeditions/nouveau', component: 'ShipmentFormPage', protected: true },
  { path: '/expeditions/:id/modifier', component: 'ShipmentFormPage', protected: true },
  { path: '/expeditions/:id', component: 'ShipmentDetailPage', protected: true },
  { path: '/pays/:paysId/entrepots', component: 'WarehousesPage', protected: true },
  { path: '/pays/:paysId/entrepots/nouveau', component: 'WarehouseFormPage', protected: true },
  {
    path: '/pays/:paysId/entrepots/:warehouseId/modifier',
    component: 'WarehouseFormPage',
    protected: true,
  },
  { path: '/pays/nouveau', component: 'CountryFormPage', protected: true },
  { path: '/pays/:paysId/modifier', component: 'CountryFormPage', protected: true },
  { path: '/overview', component: 'OverviewPage', protected: true },
];

describe('Angular route catalogue parity', () => {
  it('matches every configured URL and lazy page component to the project catalogue', async () => {
    const configured = routes.filter((route) => route.path !== '**');
    expect(configured.map((route) => (route.path === '' ? '/' : `/${route.path}`)).sort()).toEqual(
      routeCatalog.map((route) => route.path).sort(),
    );

    for (const entry of routeCatalog) {
      const routePath = entry.path === '/' ? '' : entry.path.slice(1);
      const route = configured.find((candidate) => candidate.path === routePath);
      expect(route, `Missing Angular route ${entry.path}`).toBeDefined();
      if (entry.component === null) {
        expect(route?.redirectTo).toBe('overview');
        continue;
      }

      expect(route?.loadComponent, `${entry.path} should lazy load its page`).toBeTypeOf(
        'function',
      );
      const page = await route?.loadComponent?.();
      const selector = (page as { ɵcmp?: { selectors?: string[][] } } | undefined)?.ɵcmp
        ?.selectors?.[0]?.[0];
      const expectedSelector = `app-${entry.component.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`;
      expect(selector, `Wrong page component for ${entry.path}`).toBe(expectedSelector);
      if (entry.protected) {
        expect(
          route?.canActivate?.length,
          `${entry.path} should have an access guard`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it('redirects unknown URLs to the tenant overview', () => {
    expect(routes.find((route) => route.path === '**')?.redirectTo).toBe('overview');
  });
});
