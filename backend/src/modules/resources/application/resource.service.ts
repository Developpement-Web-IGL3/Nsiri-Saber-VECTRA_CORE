import { Prisma } from '../../../generated/prisma/client.js';
import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { ApplicationError } from '../../../shared/application-error.js';
import type { CreateResourceInput, UpdateResourceInput } from '../domain/resource.schemas.js';

const resourceFields = {
  id: true,
  companyId: true,
  nom: true,
  categorie: true,
  description: true,
  quantite: true,
  unite: true,
  emplacement: true,
  statut: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const resourceTenantWhere = (companyId: number) => ({ companyId });
export const resourceIdWhere = (id: number, companyId: number) => ({ id, companyId });

export function listResources(companyId: number) {
  return prisma.resource.findMany({
    where: resourceTenantWhere(companyId),
    select: resourceFields,
    orderBy: [{ categorie: 'asc' }, { nom: 'asc' }],
  });
}

export async function createResource(
  companyId: number,
  createdById: number,
  input: CreateResourceInput,
) {
  return prisma.resource.create({
    data: {
      ...input,
      description: input.description ?? null,
      emplacement: input.emplacement ?? null,
      companyId,
      createdById,
    },
    select: resourceFields,
  });
}

export async function getResource(id: number, companyId: number) {
  const resource = await prisma.resource.findFirst({
    where: resourceIdWhere(id, companyId),
    select: resourceFields,
  });
  if (!resource) throw new ApplicationError(404, 'RESOURCE_NOT_FOUND', 'Ressource introuvable.');
  return resource;
}

export async function updateResource(id: number, companyId: number, input: UpdateResourceInput) {
  const data: Prisma.ResourceUpdateManyMutationInput = {};
  if (input.nom !== undefined) data.nom = input.nom;
  if (input.categorie !== undefined) data.categorie = input.categorie;
  if (input.description !== undefined) data.description = input.description;
  if (input.quantite !== undefined) data.quantite = input.quantite;
  if (input.unite !== undefined) data.unite = input.unite;
  if (input.emplacement !== undefined) data.emplacement = input.emplacement;
  if (input.statut !== undefined) data.statut = input.statut;

  const result = await prisma.resource.updateMany({ where: resourceIdWhere(id, companyId), data });
  if (result.count === 0)
    throw new ApplicationError(404, 'RESOURCE_NOT_FOUND', 'Ressource introuvable.');
  return getResource(id, companyId);
}

export async function deleteResource(id: number, companyId: number) {
  const result = await prisma.resource.deleteMany({ where: resourceIdWhere(id, companyId) });
  if (result.count === 0)
    throw new ApplicationError(404, 'RESOURCE_NOT_FOUND', 'Ressource introuvable.');
  return { id, deleted: true as const };
}
