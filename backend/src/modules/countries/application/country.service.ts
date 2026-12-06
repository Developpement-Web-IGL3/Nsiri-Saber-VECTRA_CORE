import { Prisma } from '../../../generated/prisma/client.js';
import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { ApplicationError } from '../../../shared/application-error.js';
import type { CreateCountryInput, UpdateCountryInput } from '../domain/country.schemas.js';

const countryFields = {
  id: true,
  nomPays: true,
  codeIso: true,
  taxeDouanierePourcentage: true,
  directeurZone: true,
  budgetInfrastructure: true,
  createdAt: true,
  updatedAt: true,
} as const;

export function listCountries(companyId: number) {
  return prisma.country.findMany({
    where: { companyId },
    select: countryFields,
    orderBy: { nomPays: 'asc' },
  });
}
export async function createCountry(companyId: number, input: CreateCountryInput) {
  try {
    return await prisma.country.create({ data: { ...input, companyId }, select: countryFields });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ApplicationError(
        409,
        'COUNTRY_ISO_EXISTS',
        'Un pays utilise déjà ce code ISO dans votre entreprise.',
      );
    }
    throw error;
  }
}

export async function getCountry(id: number, companyId: number) {
  const country = await prisma.country.findFirst({
    where: { id, companyId },
    select: countryFields,
  });
  if (!country) throw new ApplicationError(404, 'COUNTRY_NOT_FOUND', 'Pays introuvable.');
  return country;
}

export async function updateCountry(id: number, companyId: number, input: UpdateCountryInput) {
  const data: Prisma.CountryUpdateManyMutationInput = {};
  if (input.nomPays !== undefined) data.nomPays = input.nomPays;
  if (input.codeIso !== undefined) data.codeIso = input.codeIso;
  if (input.taxeDouanierePourcentage !== undefined)
    data.taxeDouanierePourcentage = input.taxeDouanierePourcentage;
  if (input.directeurZone !== undefined) data.directeurZone = input.directeurZone;
  if (input.budgetInfrastructure !== undefined)
    data.budgetInfrastructure = input.budgetInfrastructure;
  try {
    const result = await prisma.country.updateMany({ where: { id, companyId }, data });
    if (result.count === 0)
      throw new ApplicationError(404, 'COUNTRY_NOT_FOUND', 'Pays introuvable.');
    return await getCountry(id, companyId);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ApplicationError(
        409,
        'COUNTRY_ISO_EXISTS',
        'Un pays utilise déjà ce code ISO dans votre entreprise.',
      );
    }
    throw error;
  }
}

export async function deleteCountry(id: number, companyId: number) {
  try {
    const result = await prisma.country.deleteMany({ where: { id, companyId } });
    if (result.count === 0)
      throw new ApplicationError(404, 'COUNTRY_NOT_FOUND', 'Pays introuvable.');
    return { id, deleted: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      throw new ApplicationError(
        409,
        'COUNTRY_HAS_WAREHOUSES',
        'Ce pays ne peut pas être supprimé tant que des entrepôts y sont rattachés.',
      );
    }
    throw error;
  }
}
