import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../../config/env.js';
import { prisma } from '../../../infrastructure/database/prisma-client.js';

export interface AuthenticatedUser {
  id: number;
  role: 'ADMIN' | 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE';
  status: 'EN_ATTENTE' | 'ACTIF' | 'SUSPENDU';
  companyId: number | null;
}

export function isActiveAccount(user: Pick<AuthenticatedUser, 'status'>): boolean {
  return user.status === 'ACTIF';
}

export function hasValidAccountScope(user: Pick<AuthenticatedUser, 'role' | 'companyId'>): boolean {
  return (user.role === 'ADMIN') === (user.companyId === null);
}

export async function requireAuth(request: Request, response: Response, next: NextFunction) {
  const token = request.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) {
    return response
      .status(401)
      .json({ error: { code: 'AUTH_REQUIRED', message: 'Authentification requise.' } });
  }
  let subject: string;
  try {
    const claims = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof claims === 'string' || typeof claims.sub !== 'string' || !/^\d+$/.test(claims.sub)) {
      return response
        .status(401)
        .json({ error: { code: 'INVALID_TOKEN', message: 'Session invalide.' } });
    }
    subject = claims.sub;
  } catch {
    return response
      .status(401)
      .json({ error: { code: 'INVALID_TOKEN', message: 'Session invalide ou expirée.' } });
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(subject) },
      select: {
        id: true,
        role: true,
        status: true,
        companyId: true,
        company: { select: { active: true } },
      },
    });
    if (!user || !isActiveAccount(user) || (user.companyId !== null && !user.company?.active)) {
      return response
        .status(401)
        .json({ error: { code: 'SESSION_INACTIVE', message: "Cette session n'est plus active." } });
    }
    if (!hasValidAccountScope(user)) {
      return response.status(403).json({
        error: { code: 'INVALID_ACCOUNT_SCOPE', message: 'Le périmètre du compte est invalide.' },
      });
    }
    response.locals.authUser = user satisfies AuthenticatedUser;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireRoles(...roles: AuthenticatedUser['role'][]) {
  return (_request: Request, response: Response, next: NextFunction) => {
    const user = response.locals.authUser as AuthenticatedUser | undefined;
    if (!user)
      return response
        .status(401)
        .json({ error: { code: 'AUTH_REQUIRED', message: 'Authentification requise.' } });
    if (!roles.includes(user.role))
      return response
        .status(403)
        .json({ error: { code: 'FORBIDDEN', message: 'Accès interdit.' } });
    return next();
  };
}
