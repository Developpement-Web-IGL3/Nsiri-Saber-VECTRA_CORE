import { Prisma } from '../../../generated/prisma/client.js';
import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { logSecurityEvent } from '../../../infrastructure/logging/security-audit.js';
import { IdentityError } from '../../identity/application/identity.service.js';
import type { CreateCompanyInput, UpdateUserInput } from '../domain/admin.schemas.js';

const slugify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 140) || 'entreprise';

export function listCompanies() {
  return prisma.company.findMany({
    select: {
      id: true,
      nom: true,
      slug: true,
      active: true,
      createdAt: true,
      _count: { select: { users: true } },
    },
    orderBy: { nom: 'asc' },
  });
}

export async function createCompany(input: CreateCompanyInput) {
  const slug = slugify(input.nom);
  try {
    const company = await prisma.company.create({
      data: { nom: input.nom, slug },
      select: { id: true, nom: true, slug: true, active: true, createdAt: true },
    });
    logSecurityEvent({ event: 'admin.company.created' });
    return company;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new IdentityError(
        409,
        'COMPANY_SLUG_IN_USE',
        'Une entreprise utilise déjà ce nom ou ce slug.',
      );
    }
    throw error;
  }
}

export function listUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      nomComplet: true,
      username: true,
      email: true,
      role: true,
      status: true,
      companyId: true,
      company: { select: { nom: true } },
    },
    orderBy: [{ companyId: 'asc' }, { nomComplet: 'asc' }],
  });
}

export async function updateUser(id: number, input: UpdateUserInput) {
  const data: Prisma.UserUpdateInput = {};
  if (input.status !== undefined) data.status = input.status;
  if (input.role !== undefined) data.role = input.role;
  try {
    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        nomComplet: true,
        username: true,
        email: true,
        role: true,
        status: true,
        companyId: true,
        company: { select: { nom: true } },
      },
    });
    logSecurityEvent({
      event: 'admin.user.updated',
      changedFields: [
        ...(input.role !== undefined ? (['role'] as const) : []),
        ...(input.status !== undefined ? (['status'] as const) : []),
      ],
    });
    return user;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new IdentityError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable.');
    }
    throw error;
  }
}
