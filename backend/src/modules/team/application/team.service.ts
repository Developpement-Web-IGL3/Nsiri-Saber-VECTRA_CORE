import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { ApplicationError } from '../../../shared/application-error.js';
import { logSecurityEvent } from '../../../infrastructure/logging/security-audit.js';

const memberSelect = {
  id: true,
  nomComplet: true,
  username: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
} as const;

export const teamMemberListWhere = (companyId: number, presidentId: number) => ({
  companyId,
  id: { not: presidentId },
});

export const teamMemberUpdateWhere = (companyId: number, memberId: number) => ({
  companyId,
  id: memberId,
});

export async function listCompanyMembers(companyId: number, presidentId: number) {
  return prisma.user.findMany({
    where: teamMemberListWhere(companyId, presidentId),
    select: memberSelect,
    orderBy: [{ status: 'asc' }, { nomComplet: 'asc' }],
  });
}

export async function updateCompanyMemberStatus(
  companyId: number,
  presidentId: number,
  memberId: number,
  status: 'ACTIF' | 'SUSPENDU',
) {
  if (memberId === presidentId) {
    throw new ApplicationError(
      404,
      'TEAM_MEMBER_NOT_FOUND',
      'Membre introuvable dans cette entreprise.',
    );
  }

  const result = await prisma.user.updateMany({
    where: teamMemberUpdateWhere(companyId, memberId),
    data: { status },
  });
  if (result.count === 0) {
    throw new ApplicationError(
      404,
      'TEAM_MEMBER_NOT_FOUND',
      'Membre introuvable dans cette entreprise.',
    );
  }

  const member = await prisma.user.findFirst({
    where: teamMemberUpdateWhere(companyId, memberId),
    select: memberSelect,
  });
  if (!member) {
    throw new ApplicationError(
      404,
      'TEAM_MEMBER_NOT_FOUND',
      'Membre introuvable dans cette entreprise.',
    );
  }
  logSecurityEvent({
    event: 'team.member.status_updated',
    status,
  });
  return member;
}
