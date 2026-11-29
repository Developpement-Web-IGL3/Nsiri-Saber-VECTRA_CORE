import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from './infrastructure/database/prisma-client.js';

const email = process.env['SYSTEM_ADMIN_EMAIL']?.trim().toLowerCase();
const password = process.env['SYSTEM_ADMIN_PASSWORD'];

if (!email || !password || password.length < 12) {
  throw new Error(
    'Set SYSTEM_ADMIN_EMAIL and a SYSTEM_ADMIN_PASSWORD of at least 12 characters before seeding.',
  );
}

try {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && (existing.role !== 'ADMIN' || existing.companyId !== null)) {
    throw new Error(
      'SYSTEM_ADMIN_EMAIL belongs to a non-admin user; refusing to elevate that account.',
    );
  }
  const username = 'system-admin';
  const usernameOwner = await prisma.user.findUnique({ where: { username } });
  if (usernameOwner && usernameOwner.email !== email) {
    throw new Error('Username system-admin is already assigned to another account.');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    create: {
      nomComplet: 'Administrateur système',
      username,
      email,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIF',
      companyId: null,
    },
    update: {
      nomComplet: 'Administrateur système',
      username,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIF',
      companyId: null,
    },
  });
  console.info('System administrator is ready.');
} finally {
  await prisma.$disconnect();
}
