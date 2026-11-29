import { Prisma } from '../../../generated/prisma/client.js';
import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { logSecurityEvent } from '../../../infrastructure/logging/security-audit.js';
import { hashPassword, issueAuthToken, verifyPassword } from './auth-crypto.js';
import type { LoginInput, RegisterInput } from '../domain/auth.schemas.js';

export class IdentityError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const publicUser = (user: {
  id: number;
  nomComplet: string;
  username: string;
  email: string;
  role: string;
  status: string;
  companyId: number | null;
}) => ({
  id: user.id,
  nomComplet: user.nomComplet,
  username: user.username,
  email: user.email,
  role: user.role,
  status: user.status,
  companyId: user.companyId,
});

export async function listSignupCompanies() {
  return prisma.company.findMany({
    where: { active: true },
    select: { id: true, nom: true, slug: true },
    orderBy: { nom: 'asc' },
  });
}

export async function register(input: RegisterInput) {
  const company = await prisma.company.findFirst({ where: { id: input.companyId, active: true } });
  if (!company)
    throw new IdentityError(400, 'COMPANY_UNAVAILABLE', "Cette entreprise n'est pas disponible.");

  const passwordHash = await hashPassword(input.password);
  try {
    const user = await prisma.$transaction(async (tx) => {
      const firstPresident =
        (await tx.user.count({ where: { companyId: company.id, role: 'PDG' } })) === 0;
      return tx.user.create({
        data: {
          nomComplet: input.nomComplet,
          username: input.username,
          email: input.email,
          passwordHash,
          role: input.role,
          status: firstPresident && input.role === 'PDG' ? 'ACTIF' : 'EN_ATTENTE',
          companyId: company.id,
        },
      });
    });
    logSecurityEvent({
      event: 'auth.registration.created',
      role: user.role,
    });
    return {
      user: publicUser(user),
      token: user.status === 'ACTIF' ? issueAuthToken(user) : null,
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new IdentityError(
        409,
        'IDENTITY_IN_USE',
        "Nom d'utilisateur ou adresse e-mail déjà utilisé.",
      );
    }
    throw error;
  }
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: input.identifier }, { username: input.identifier }] },
  });
  const passwordMatches = user ? await verifyPassword(input.password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    logSecurityEvent({ event: 'auth.login.failed', reason: 'invalid_credentials' });
    throw new IdentityError(401, 'INVALID_CREDENTIALS', 'Identifiants invalides.');
  }
  if (user.status !== 'ACTIF') {
    logSecurityEvent({ event: 'auth.login.failed', reason: 'inactive_account' });
    throw new IdentityError(403, 'ACCOUNT_INACTIVE', "Ce compte n'est pas actif.");
  }
  if (user.companyId !== null) {
    const company = await prisma.company.findFirst({ where: { id: user.companyId, active: true } });
    if (!company) {
      logSecurityEvent({ event: 'auth.login.failed', reason: 'inactive_company' });
      throw new IdentityError(403, 'COMPANY_INACTIVE', "Cette entreprise n'est pas active.");
    }
  }
  logSecurityEvent({
    event: 'auth.login.succeeded',
    role: user.role,
  });
  return { user: publicUser(user), token: issueAuthToken(user) };
}
