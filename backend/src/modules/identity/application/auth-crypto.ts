import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../../config/env.js';

const passwordSaltRounds = 12;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, passwordSaltRounds);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function issueAuthToken(user: {
  id: number;
  role: 'ADMIN' | 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE';
  companyId: number | null;
}): string {
  return jwt.sign(
    { sub: String(user.id), role: user.role, companyId: user.companyId },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN as NonNullable<jwt.SignOptions['expiresIn']>,
    },
  );
}
