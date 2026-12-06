import { Prisma } from '../../../generated/prisma/client.js';
import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { ApplicationError } from '../../../shared/application-error.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import type {
  CreateShipmentInput,
  ShipmentListQuery,
  UpdateShipmentInput,
  WarehouseShipmentQuery,
} from '../domain/shipment.schemas.js';

const shipmentFields = {
  id: true,
  referenceCargaison: true,
  entrepotDepartId: true,
  entrepotArriveeId: true,
  valeurMarchandise: true,
  volumeUnites: true,
  statut: true,
  dateExpedition: true,
  createdAt: true,
  updatedAt: true,
  entrepotDepart: {
    select: {
      id: true,
      nomEntrepot: true,
      ville: true,
      pays: { select: { nomPays: true, codeIso: true } },
    },
  },
  entrepotArrivee: {
    select: {
      id: true,
      nomEntrepot: true,
      ville: true,
      pays: { select: { nomPays: true, codeIso: true } },
    },
  },
} as const;

type DatabaseTransaction = Prisma.TransactionClient;

async function visibleWarehouseIds(
  tx: DatabaseTransaction,
  user: AuthenticatedUser,
): Promise<number[] | null> {
  if (user.role !== 'CHEF_EQUIPE') return null;
  const assignments = await tx.userWarehouse.findMany({
    where: { userId: user.id },
    select: { warehouseId: true },
  });
  return assignments.length ? assignments.map((assignment) => assignment.warehouseId) : null;
}

async function requireWarehouse(
  tx: DatabaseTransaction,
  id: number,
  companyId: number,
  allowedIds: number[] | null,
  requireActive: boolean,
) {
  const warehouse = await tx.warehouse.findFirst({
    where: {
      id,
      companyId,
      ...(requireActive ? { archivee: false } : {}),
      ...(allowedIds === null ? {} : { AND: [{ id: { in: allowedIds } }] }),
    },
    select: { id: true, capaciteActuelle: true, capaciteTotale: true, archivee: true },
  });
  if (!warehouse)
    throw new ApplicationError(
      404,
      'WAREHOUSE_NOT_FOUND',
      'Entrepôt introuvable dans votre périmètre.',
    );
  return warehouse;
}

function searchable(search: string): Prisma.ShipmentWhereInput {
  return {
    OR: [
      { referenceCargaison: { contains: search, mode: 'insensitive' } },
      { entrepotDepart: { is: { nomEntrepot: { contains: search, mode: 'insensitive' } } } },
      { entrepotDepart: { is: { ville: { contains: search, mode: 'insensitive' } } } },
      { entrepotArrivee: { is: { nomEntrepot: { contains: search, mode: 'insensitive' } } } },
      { entrepotArrivee: { is: { ville: { contains: search, mode: 'insensitive' } } } },
    ],
  };
}

function baseWhere(
  companyId: number,
  allowedIds: number[] | null,
  query: ShipmentListQuery,
): Prisma.ShipmentWhereInput {
  const conditions: Prisma.ShipmentWhereInput[] = [];
  if (allowedIds !== null) {
    conditions.push({
      OR: [{ entrepotDepartId: { in: allowedIds } }, { entrepotArriveeId: { in: allowedIds } }],
    });
  }
  if (query.statut) conditions.push({ statut: query.statut });
  if (query.search) conditions.push(searchable(query.search));
  return { companyId, AND: conditions };
}

export async function listShipments(
  companyId: number,
  user: AuthenticatedUser,
  query: ShipmentListQuery,
) {
  const allowedIds = await visibleWarehouseIds(prisma, user);
  return prisma.shipment.findMany({
    where: baseWhere(companyId, allowedIds, query),
    select: shipmentFields,
    orderBy: [{ dateExpedition: 'desc' }, { id: 'desc' }],
  });
}

export async function listWarehouseShipments(
  warehouseId: number,
  companyId: number,
  user: AuthenticatedUser,
  query: WarehouseShipmentQuery,
) {
  const allowedIds = await visibleWarehouseIds(prisma, user);
  const warehouse = await prisma.warehouse.findFirst({
    where: {
      id: warehouseId,
      companyId,
      archivee: false,
      ...(allowedIds === null ? {} : { AND: [{ id: { in: allowedIds } }] }),
    },
    select: { id: true },
  });
  if (!warehouse)
    throw new ApplicationError(
      404,
      'WAREHOUSE_NOT_FOUND',
      'Entrepôt introuvable dans votre périmètre.',
    );

  const conditions: Prisma.ShipmentWhereInput[] = [];
  if (query.direction === 'incoming') conditions.push({ entrepotArriveeId: warehouseId });
  else if (query.direction === 'outgoing') conditions.push({ entrepotDepartId: warehouseId });
  else
    conditions.push({
      OR: [{ entrepotDepartId: warehouseId }, { entrepotArriveeId: warehouseId }],
    });
  if (allowedIds !== null)
    conditions.push({
      OR: [{ entrepotDepartId: { in: allowedIds } }, { entrepotArriveeId: { in: allowedIds } }],
    });
  if (query.statut) conditions.push({ statut: query.statut });
  if (query.search) conditions.push(searchable(query.search));

  return prisma.shipment.findMany({
    where: { companyId, AND: conditions },
    select: shipmentFields,
    orderBy: [{ dateExpedition: 'desc' }, { id: 'desc' }],
  });
}

export async function getShipment(id: number, companyId: number, user: AuthenticatedUser) {
  const allowedIds = await visibleWarehouseIds(prisma, user);
  const shipment = await prisma.shipment.findFirst({
    where: { id, ...baseWhere(companyId, allowedIds, {}) },
    select: shipmentFields,
  });
  if (!shipment)
    throw new ApplicationError(
      404,
      'SHIPMENT_NOT_FOUND',
      'Expédition introuvable dans votre périmètre.',
    );
  return shipment;
}

async function requireMutableShipment(
  tx: DatabaseTransaction,
  id: number,
  companyId: number,
  allowedIds: number[] | null,
) {
  const shipment = await tx.shipment.findFirst({ where: { id, companyId } });
  if (!shipment)
    throw new ApplicationError(
      404,
      'SHIPMENT_NOT_FOUND',
      'Expédition introuvable dans votre entreprise.',
    );
  await requireWarehouse(tx, shipment.entrepotDepartId, companyId, allowedIds, false);
  await requireWarehouse(tx, shipment.entrepotArriveeId, companyId, allowedIds, false);
  return shipment;
}

async function reserveDestination(
  tx: DatabaseTransaction,
  warehouseId: number,
  companyId: number,
  volume: number,
) {
  const warehouse = await tx.warehouse.findFirst({
    where: { id: warehouseId, companyId, archivee: false },
  });
  if (!warehouse)
    throw new ApplicationError(
      404,
      'WAREHOUSE_NOT_FOUND',
      'Le site de destination est introuvable ou archivé.',
    );
  const updated = await tx.warehouse.updateMany({
    where: {
      id: warehouseId,
      companyId,
      archivee: false,
      capaciteActuelle: { lte: warehouse.capaciteTotale - volume },
    },
    data: { capaciteActuelle: { increment: volume } },
  });
  if (!updated.count)
    throw new ApplicationError(
      409,
      'CAPACITY_EXCEEDED',
      'La capacité disponible à destination est insuffisante.',
    );
}

async function releaseDestination(
  tx: DatabaseTransaction,
  warehouseId: number,
  companyId: number,
  volume: number,
) {
  const updated = await tx.warehouse.updateMany({
    where: { id: warehouseId, companyId, capaciteActuelle: { gte: volume } },
    data: { capaciteActuelle: { decrement: volume } },
  });
  if (!updated.count)
    throw new ApplicationError(
      409,
      'CAPACITY_INCONSISTENT',
      'La capacité du site ne correspond plus aux réservations de ce transport.',
    );
}

async function translateTransactionError<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ApplicationError(
        409,
        'SHIPMENT_REFERENCE_IN_USE',
        'Cette référence d’expédition existe déjà dans votre entreprise.',
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      throw new ApplicationError(
        409,
        'SHIPMENT_CONFLICT',
        'Les capacités ont changé pendant l’opération. Rechargez puis réessayez.',
      );
    }
    throw error;
  }
}

export async function createShipment(
  companyId: number,
  user: AuthenticatedUser,
  input: CreateShipmentInput,
) {
  return translateTransactionError(() =>
    prisma.$transaction(
      async (tx) => {
        if (input.entrepotDepartId === input.entrepotArriveeId) {
          throw new ApplicationError(
            400,
            'SHIPMENT_ROUTE_INVALID',
            'Le départ et l’arrivée doivent être deux sites différents.',
          );
        }
        const allowedIds = await visibleWarehouseIds(tx, user);
        await requireWarehouse(tx, input.entrepotDepartId, companyId, allowedIds, true);
        await requireWarehouse(tx, input.entrepotArriveeId, companyId, allowedIds, true);
        await reserveDestination(tx, input.entrepotArriveeId, companyId, input.volumeUnites);

        const data: Prisma.ShipmentUncheckedCreateInput = {
          companyId,
          referenceCargaison: input.referenceCargaison,
          entrepotDepartId: input.entrepotDepartId,
          entrepotArriveeId: input.entrepotArriveeId,
          valeurMarchandise: input.valeurMarchandise,
          volumeUnites: input.volumeUnites,
          statut: input.statut,
          ...(input.dateExpedition === undefined ? {} : { dateExpedition: input.dateExpedition }),
        };
        return tx.shipment.create({ data, select: shipmentFields });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    ),
  );
}

export async function updateShipment(
  id: number,
  companyId: number,
  user: AuthenticatedUser,
  input: UpdateShipmentInput,
) {
  return translateTransactionError(() =>
    prisma.$transaction(
      async (tx) => {
        const allowedIds = await visibleWarehouseIds(tx, user);
        const existing = await requireMutableShipment(tx, id, companyId, allowedIds);
        const entrepotDepartId = input.entrepotDepartId ?? existing.entrepotDepartId;
        const entrepotArriveeId = input.entrepotArriveeId ?? existing.entrepotArriveeId;
        if (entrepotDepartId === entrepotArriveeId) {
          throw new ApplicationError(
            400,
            'SHIPMENT_ROUTE_INVALID',
            'Le départ et l’arrivée doivent être deux sites différents.',
          );
        }

        const departureChanged = entrepotDepartId !== existing.entrepotDepartId;
        const arrivalChanged = entrepotArriveeId !== existing.entrepotArriveeId;
        await requireWarehouse(tx, entrepotDepartId, companyId, allowedIds, departureChanged);
        await requireWarehouse(tx, entrepotArriveeId, companyId, allowedIds, arrivalChanged);

        const volumeUnites = input.volumeUnites ?? existing.volumeUnites;
        if (arrivalChanged) {
          await releaseDestination(
            tx,
            existing.entrepotArriveeId,
            companyId,
            existing.volumeUnites,
          );
          await reserveDestination(tx, entrepotArriveeId, companyId, volumeUnites);
        } else if (volumeUnites > existing.volumeUnites) {
          await reserveDestination(
            tx,
            entrepotArriveeId,
            companyId,
            volumeUnites - existing.volumeUnites,
          );
        } else if (volumeUnites < existing.volumeUnites) {
          await releaseDestination(
            tx,
            entrepotArriveeId,
            companyId,
            existing.volumeUnites - volumeUnites,
          );
        }

        const data: Prisma.ShipmentUncheckedUpdateInput = {};
        if (input.referenceCargaison !== undefined)
          data.referenceCargaison = input.referenceCargaison;
        if (departureChanged) data.entrepotDepartId = entrepotDepartId;
        if (arrivalChanged) data.entrepotArriveeId = entrepotArriveeId;
        if (input.valeurMarchandise !== undefined) data.valeurMarchandise = input.valeurMarchandise;
        if (input.volumeUnites !== undefined) data.volumeUnites = input.volumeUnites;
        if (input.statut !== undefined) data.statut = input.statut;
        if (input.dateExpedition !== undefined) data.dateExpedition = input.dateExpedition;
        await tx.shipment.update({ where: { id }, data });
        return tx.shipment.findUniqueOrThrow({ where: { id }, select: shipmentFields });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    ),
  );
}

export async function deleteShipment(id: number, companyId: number, user: AuthenticatedUser) {
  return translateTransactionError(() =>
    prisma.$transaction(
      async (tx) => {
        const allowedIds = await visibleWarehouseIds(tx, user);
        const shipment = await requireMutableShipment(tx, id, companyId, allowedIds);
        await releaseDestination(tx, shipment.entrepotArriveeId, companyId, shipment.volumeUnites);
        await tx.shipment.delete({ where: { id } });
        return { id, deleted: true };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    ),
  );
}
