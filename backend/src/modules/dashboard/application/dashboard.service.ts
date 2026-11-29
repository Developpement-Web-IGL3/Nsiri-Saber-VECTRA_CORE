import { prisma } from '../../../infrastructure/database/prisma-client.js';
import type { AuthenticatedUser } from '../../identity/http/auth.middleware.js';

const statuses = ['EN_PREPARATION', 'EN_TRANSIT', 'DEDOUANEMENT', 'LIVRE'] as const;

async function visibleWarehouseIds(user: AuthenticatedUser): Promise<number[] | null> {
  if (user.role !== 'CHEF_EQUIPE') return null;
  const assignments = await prisma.userWarehouse.findMany({
    where: { userId: user.id },
    select: { warehouseId: true },
  });
  return assignments.length ? assignments.map((assignment) => assignment.warehouseId) : null;
}

export async function getDashboardOverview(companyId: number, user: AuthenticatedUser) {
  const allowedIds = await visibleWarehouseIds(user);
  const warehouseScope = allowedIds === null ? {} : { id: { in: allowedIds } };
  const shipmentScope =
    allowedIds === null
      ? {}
      : {
          OR: [{ entrepotDepartId: { in: allowedIds } }, { entrepotArriveeId: { in: allowedIds } }],
        };
  const activeWhere = { companyId, statut: { not: 'LIVRE' as const }, ...shipmentScope };
  const recentWhere = { companyId, ...shipmentScope };

  const [warehouses, activeTotals, statusCounts, destinationTotals, recent] = await Promise.all([
    prisma.warehouse.findMany({
      where: { companyId, archivee: false, ...warehouseScope },
      select: {
        id: true,
        nomEntrepot: true,
        ville: true,
        capaciteActuelle: true,
        capaciteTotale: true,
        pays: { select: { id: true, nomPays: true, codeIso: true } },
      },
      orderBy: [{ pays: { nomPays: 'asc' } }, { nomEntrepot: 'asc' }],
    }),
    prisma.shipment.aggregate({
      where: activeWhere,
      _count: { _all: true },
      _sum: { valeurMarchandise: true },
    }),
    prisma.shipment.groupBy({
      by: ['statut'],
      where: { companyId, ...shipmentScope },
      _count: { _all: true },
    }),
    prisma.shipment.groupBy({
      by: ['entrepotArriveeId'],
      where: activeWhere,
      _count: { _all: true },
      _sum: { valeurMarchandise: true },
    }),
    prisma.shipment.findMany({
      where: recentWhere,
      select: {
        id: true,
        referenceCargaison: true,
        statut: true,
        valeurMarchandise: true,
        updatedAt: true,
        entrepotDepart: { select: { nomEntrepot: true, ville: true } },
        entrepotArrivee: { select: { nomEntrepot: true, ville: true } },
      },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      take: 8,
    }),
  ]);

  const capacityUnits = warehouses.reduce((sum, warehouse) => sum + warehouse.capaciteTotale, 0);
  const occupiedUnits = warehouses.reduce((sum, warehouse) => sum + warehouse.capaciteActuelle, 0);
  const occupancyPercent = capacityUnits
    ? Math.round((occupiedUnits / capacityUnits) * 1000) / 10
    : 0;
  const alerts = warehouses
    .filter(
      (warehouse) =>
        warehouse.capaciteTotale > 0 &&
        warehouse.capaciteActuelle / warehouse.capaciteTotale > 0.85,
    )
    .map((warehouse) => ({
      id: warehouse.id,
      nomEntrepot: warehouse.nomEntrepot,
      ville: warehouse.ville,
      pays: warehouse.pays,
      capaciteActuelle: warehouse.capaciteActuelle,
      capaciteTotale: warehouse.capaciteTotale,
      tauxOccupationPourcentage:
        Math.round((warehouse.capaciteActuelle / warehouse.capaciteTotale) * 1000) / 10,
    }));

  const destinationIds = destinationTotals.map((row) => row.entrepotArriveeId);
  const destinationWarehouses = destinationIds.length
    ? await prisma.warehouse.findMany({
        where: { companyId, id: { in: destinationIds } },
        select: {
          id: true,
          pays: {
            select: { id: true, nomPays: true, codeIso: true, taxeDouanierePourcentage: true },
          },
        },
      })
    : [];
  const warehouseCountry = new Map(
    destinationWarehouses.map((warehouse) => [warehouse.id, warehouse.pays]),
  );
  const countryTotals = new Map<
    number,
    {
      id: number;
      nomPays: string;
      codeIso: string;
      nombreExpeditions: number;
      valeurDeclaree: number;
      droitsEstimes: number;
    }
  >();
  for (const row of destinationTotals) {
    const country = warehouseCountry.get(row.entrepotArriveeId);
    if (!country) continue;
    const total = countryTotals.get(country.id) ?? {
      id: country.id,
      nomPays: country.nomPays,
      codeIso: country.codeIso,
      nombreExpeditions: 0,
      valeurDeclaree: 0,
      droitsEstimes: 0,
    };
    const value = row._sum.valeurMarchandise ?? 0;
    total.nombreExpeditions += row._count._all;
    total.valeurDeclaree += value;
    total.droitsEstimes += (value * country.taxeDouanierePourcentage) / 100;
    countryTotals.set(country.id, total);
  }

  const counts = new Map(statusCounts.map((row) => [row.statut, row._count._all]));
  return {
    generatedAt: new Date().toISOString(),
    sites: {
      nombreActif: warehouses.length,
      capaciteOccupee: occupiedUnits,
      capaciteTotale: capacityUnits,
      tauxOccupationPourcentage: occupancyPercent,
      alertes: alerts,
    },
    expeditions: {
      nombreActif: activeTotals._count._all,
      valeurDeclareeActive: activeTotals._sum.valeurMarchandise ?? 0,
      droitsDouaniersEstimes: Array.from(countryTotals.values()).reduce(
        (sum, country) => sum + country.droitsEstimes,
        0,
      ),
      repartitionStatuts: statuses.map((statut) => ({ statut, nombre: counts.get(statut) ?? 0 })),
      repartitionPaysArrivee: Array.from(countryTotals.values()).sort(
        (a, b) => b.valeurDeclaree - a.valeurDeclaree,
      ),
      recentes: recent,
    },
  };
}
