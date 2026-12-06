import { Prisma } from '../../../generated/prisma/client.js';
import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { ApplicationError } from '../../../shared/application-error.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import type { CreateWarehouseInput, UpdateWarehouseInput } from '../domain/warehouse.schemas.js';

const warehouseFields = {
  id: true,
  paysId: true,
  ville: true,
  nomEntrepot: true,
  capaciteActuelle: true,
  capaciteTotale: true,
  responsableSite: true,
  archivee: true,
  createdAt: true,
  updatedAt: true,
  pays: { select: { nomPays: true, codeIso: true } },
} as const;

async function assignedWarehouseIds(user: AuthenticatedUser) {
  if (user.role !== 'CHEF_EQUIPE') return null;
  const assignments = await prisma.userWarehouse.findMany({
    where: { userId: user.id },
    select: { warehouseId: true },
  });
  // No explicit site assignments means the team lead can see the whole tenant.
  return assignments.length ? assignments.map((assignment) => assignment.warehouseId) : null;
}

export async function listWarehouses(companyId: number, user: AuthenticatedUser, paysId?: number) {
  const allowedIds = await assignedWarehouseIds(user);
  return prisma.warehouse.findMany({
    where: {
      companyId,
      archivee: false,
      ...(paysId === undefined ? {} : { paysId }),
      ...(allowedIds === null ? {} : { id: { in: allowedIds } }),
    },
    select: warehouseFields,
    orderBy: [{ pays: { nomPays: 'asc' } }, { nomEntrepot: 'asc' }],
  });
}

export async function getWarehouse(id: number, companyId: number, user: AuthenticatedUser) {
  const allowedIds = await assignedWarehouseIds(user);
  const warehouse = await prisma.warehouse.findFirst({
    where: {
      id,
      companyId,
      archivee: false,
      ...(allowedIds === null ? {} : { AND: [{ id: { in: allowedIds } }] }),
    },
    select: warehouseFields,
  });
  if (!warehouse) throw new ApplicationError(404, 'WAREHOUSE_NOT_FOUND', 'Entrepôt introuvable.');
  return warehouse;
}

export async function listWarehousesByCountry(
  countryId: number,
  companyId: number,
  user: AuthenticatedUser,
) {
  const country = await prisma.country.findFirst({
    where: { id: countryId, companyId },
    select: { id: true },
  });
  if (!country) throw new ApplicationError(404, 'COUNTRY_NOT_FOUND', 'Pays introuvable.');
  return listWarehouses(companyId, user, countryId);
}

export async function createWarehouse(companyId: number, input: CreateWarehouseInput) {
  const country = await prisma.country.findFirst({
    where: { id: input.paysId, companyId },
    select: { id: true },
  });
  if (!country)
    throw new ApplicationError(404, 'COUNTRY_NOT_FOUND', 'Pays introuvable dans cette entreprise.');
  return prisma.warehouse.create({ data: { ...input, companyId }, select: warehouseFields });
}

export async function updateWarehouse(id: number, companyId: number, input: UpdateWarehouseInput) {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const existing = await tx.warehouse.findFirst({
          where: { id, companyId, archivee: false },
        });
        if (!existing)
          throw new ApplicationError(404, 'WAREHOUSE_NOT_FOUND', 'Entrepôt introuvable.');
        const paysId = input.paysId ?? existing.paysId;
        if (input.paysId !== undefined) {
          const country = await tx.country.findFirst({
            where: { id: paysId, companyId },
            select: { id: true },
          });
          if (!country)
            throw new ApplicationError(
              404,
              'COUNTRY_NOT_FOUND',
              'Pays introuvable dans cette entreprise.',
            );
        }
        const capaciteActuelle = input.capaciteActuelle ?? existing.capaciteActuelle;
        const capaciteTotale = input.capaciteTotale ?? existing.capaciteTotale;
        if (capaciteActuelle > capaciteTotale) {
          throw new ApplicationError(
            400,
            'CAPACITY_EXCEEDED',
            'La capacité actuelle ne peut pas dépasser la capacité totale.',
          );
        }
        const data: Prisma.WarehouseUncheckedUpdateInput = {};
        if (input.paysId !== undefined) data.paysId = input.paysId;
        if (input.ville !== undefined) data.ville = input.ville;
        if (input.nomEntrepot !== undefined) data.nomEntrepot = input.nomEntrepot;
        if (input.capaciteActuelle !== undefined) data.capaciteActuelle = input.capaciteActuelle;
        if (input.capaciteTotale !== undefined) data.capaciteTotale = input.capaciteTotale;
        if (input.responsableSite !== undefined) data.responsableSite = input.responsableSite;
        await tx.warehouse.update({ where: { id }, data });
        return tx.warehouse.findUniqueOrThrow({ where: { id }, select: warehouseFields });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      throw new ApplicationError(
        409,
        'CAPACITY_CONFLICT',
        'L’entrepôt a changé pendant la mise à jour. Rechargez puis réessayez.',
      );
    }
    throw error;
  }
}

export async function archiveWarehouse(id: number, companyId: number) {
  try {
    return await prisma.$transaction(
      async (tx) => {
        const warehouse = await tx.warehouse.findFirst({
          where: { id, companyId, archivee: false },
          select: { id: true },
        });
        if (!warehouse)
          throw new ApplicationError(404, 'WAREHOUSE_NOT_FOUND', 'Entrepôt introuvable.');
        const activeShipments = await tx.shipment.count({
          where: {
            companyId,
            statut: { not: 'LIVRE' },
            OR: [{ entrepotDepartId: id }, { entrepotArriveeId: id }],
          },
        });
        if (activeShipments)
          throw new ApplicationError(
            409,
            'WAREHOUSE_HAS_ACTIVE_SHIPMENTS',
            'Cet entrepôt est lié à des expéditions en cours.',
          );
        await tx.warehouse.update({ where: { id }, data: { archivee: true } });
        return { id, archivee: true };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      throw new ApplicationError(
        409,
        'WAREHOUSE_CONFLICT',
        "L'entrepôt a changé pendant l'opération. Rechargez puis réessayez.",
      );
    }
    throw error;
  }
}

async function assertAssignableWarehouse(
  tx: Prisma.TransactionClient,
  warehouseId: number,
  companyId: number,
) {
  const warehouse = await tx.warehouse.findFirst({
    where: { id: warehouseId, companyId, archivee: false },
    select: { id: true },
  });
  if (!warehouse) throw new ApplicationError(404, 'WAREHOUSE_NOT_FOUND', 'Entrepôt introuvable.');
}

export async function getWarehouseAssignments(warehouseId: number, companyId: number) {
  await assertAssignableWarehouse(prisma, warehouseId, companyId);
  const [candidates, assignments] = await Promise.all([
    prisma.user.findMany({
      where: { companyId, role: 'CHEF_EQUIPE', status: 'ACTIF' },
      select: { id: true, nomComplet: true, email: true },
      orderBy: { nomComplet: 'asc' },
    }),
    prisma.userWarehouse.findMany({ where: { warehouseId }, select: { userId: true } }),
  ]);
  return { candidates, userIds: assignments.map((assignment) => assignment.userId) };
}

export async function setWarehouseAssignments(
  warehouseId: number,
  companyId: number,
  userIds: number[],
) {
  return prisma.$transaction(
    async (tx) => {
      await assertAssignableWarehouse(tx, warehouseId, companyId);
      const matchedUsers = userIds.length
        ? await tx.user.count({
            where: { id: { in: userIds }, companyId, role: 'CHEF_EQUIPE', status: 'ACTIF' },
          })
        : 0;
      if (matchedUsers !== userIds.length) {
        throw new ApplicationError(
          400,
          'INVALID_WAREHOUSE_ASSIGNMENT',
          'Seuls les chefs d’équipe actifs de votre entreprise peuvent être affectés.',
        );
      }
      await tx.userWarehouse.deleteMany({ where: { warehouseId } });
      if (userIds.length)
        await tx.userWarehouse.createMany({
          data: userIds.map((userId) => ({ userId, warehouseId })),
        });
      return { warehouseId, userIds };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}
