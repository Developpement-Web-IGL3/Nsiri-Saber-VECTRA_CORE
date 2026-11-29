import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { test } from 'node:test';

process.env['NODE_ENV'] ??= 'test';
process.env['JWT_SECRET'] ??= 'integration-test-secret-with-at-least-32-characters';
process.env['FRONTEND_ORIGIN'] ??= 'http://localhost:4200';
process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';

const [{ app }, { prisma }, { env }] = await Promise.all([
  import('../../../app.js'),
  import('../../../infrastructure/database/prisma-client.js'),
  import('../../../config/env.js'),
]);

type UserRole = 'ADMIN' | 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE';

function tokenFor(user: { id: number; role: UserRole; companyId: number | null }): string {
  return jwt.sign(
    { sub: String(user.id), role: user.role, companyId: user.companyId },
    env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '5m' },
  );
}

async function responseFor(
  origin: string,
  token: string,
  path: string,
  method = 'GET',
  body?: unknown,
): Promise<Response> {
  return fetch(new URL(path, origin), {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function removeFixtures(companyIds: number[]): Promise<void> {
  await prisma.message.deleteMany({ where: { companyId: { in: companyIds } } });
  await prisma.shipment.deleteMany({ where: { companyId: { in: companyIds } } });
  await prisma.resource.deleteMany({ where: { companyId: { in: companyIds } } });
  await prisma.userWarehouse.deleteMany({
    where: { warehouse: { companyId: { in: companyIds } } },
  });
  await prisma.warehouse.deleteMany({ where: { companyId: { in: companyIds } } });
  await prisma.country.deleteMany({ where: { companyId: { in: companyIds } } });
  await prisma.user.deleteMany({ where: { companyId: { in: companyIds } } });
  await prisma.company.deleteMany({ where: { id: { in: companyIds } } });
}

test('PostgreSQL enforces tenant foreign keys and API denies cross-tenant IDOR', async () => {
  const suffix = randomUUID().replaceAll('-', '').slice(0, 20);
  const companyIds: number[] = [];
  const systemUserIds: number[] = [];
  let server: Server | undefined;
  try {
    const companyA = await prisma.company.create({
      data: { nom: `Tenant A ${suffix}`, slug: `tenant-a-${suffix}` },
    });
    companyIds.push(companyA.id);
    const companyB = await prisma.company.create({
      data: { nom: `Tenant B ${suffix}`, slug: `tenant-b-${suffix}` },
    });
    companyIds.push(companyB.id);

    const [presidentA, presidentB, memberB, admin] = await Promise.all([
      prisma.user.create({
        data: {
          nomComplet: 'President A',
          username: `pa${suffix}`,
          email: `pa${suffix}@test.invalid`,
          passwordHash: await bcrypt.hash('integration-password-a', 4),
          role: 'PDG',
          status: 'ACTIF',
          companyId: companyA.id,
        },
      }),
      prisma.user.create({
        data: {
          nomComplet: 'President B',
          username: `pb${suffix}`,
          email: `pb${suffix}@test.invalid`,
          passwordHash: await bcrypt.hash('integration-password-b', 4),
          role: 'PDG',
          status: 'ACTIF',
          companyId: companyB.id,
        },
      }),
      prisma.user.create({
        data: {
          nomComplet: 'Member B',
          username: `mb${suffix}`,
          email: `mb${suffix}@test.invalid`,
          passwordHash: await bcrypt.hash('integration-password-member', 4),
          role: 'EMPLOYE',
          status: 'ACTIF',
          companyId: companyB.id,
        },
      }),
      prisma.user.create({
        data: {
          nomComplet: 'System Admin',
          username: `ad${suffix}`,
          email: `ad${suffix}@test.invalid`,
          passwordHash: await bcrypt.hash('integration-password-admin', 4),
          role: 'ADMIN',
          status: 'ACTIF',
          companyId: null,
        },
      }),
    ]);
    systemUserIds.push(admin.id);
    const [countryA, countryB] = await Promise.all([
      prisma.country.create({
        data: {
          companyId: companyA.id,
          nomPays: 'Pays A',
          codeIso: 'AA',
          taxeDouanierePourcentage: 2,
          directeurZone: 'Directeur A',
          budgetInfrastructure: 1000,
        },
      }),
      prisma.country.create({
        data: {
          companyId: companyB.id,
          nomPays: 'Pays B',
          codeIso: 'BB',
          taxeDouanierePourcentage: 3,
          directeurZone: 'Directeur B',
          budgetInfrastructure: 2000,
        },
      }),
    ]);
    const [warehouseB1, warehouseB2] = await Promise.all([
      prisma.warehouse.create({
        data: {
          companyId: companyB.id,
          paysId: countryB.id,
          ville: 'Ville B1',
          nomEntrepot: `Depot B1 ${suffix}`,
          capaciteTotale: 100,
          responsableSite: 'Responsable B1',
        },
      }),
      prisma.warehouse.create({
        data: {
          companyId: companyB.id,
          paysId: countryB.id,
          ville: 'Ville B2',
          nomEntrepot: `Depot B2 ${suffix}`,
          capaciteTotale: 100,
          responsableSite: 'Responsable B2',
        },
      }),
    ]);
    const resourceB = await prisma.resource.create({
      data: {
        companyId: companyB.id,
        createdById: memberB.id,
        nom: 'Ressource B',
        categorie: 'MATERIEL',
      },
    });
    const messageB = await prisma.message.create({
      data: {
        companyId: companyB.id,
        senderId: presidentB.id,
        recipientId: memberB.id,
        sujet: 'Message B',
        contenu: 'Contenu privé du tenant B',
      },
    });
    const shipmentB = await prisma.shipment.create({
      data: {
        companyId: companyB.id,
        referenceCargaison: `shipment-${suffix}`,
        entrepotDepartId: warehouseB1.id,
        entrepotArriveeId: warehouseB2.id,
        valeurMarchandise: 250,
        volumeUnites: 1,
      },
    });

    const isTenantForeignKeyViolation = (error: unknown): boolean =>
      typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2003';
    await assert.rejects(
      prisma.resource.create({
        data: {
          companyId: companyA.id,
          createdById: memberB.id,
          nom: 'Mauvaise société',
          categorie: 'MATERIEL',
        },
      }),
      isTenantForeignKeyViolation,
    );
    await assert.rejects(
      prisma.message.create({
        data: {
          companyId: companyA.id,
          senderId: presidentA.id,
          recipientId: memberB.id,
          sujet: 'Mauvais tenant',
          contenu: 'Doit échouer',
        },
      }),
      isTenantForeignKeyViolation,
    );

    server = createServer(app);
    await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    const tokenA = tokenFor(presidentA);
    const adminToken = tokenFor(admin);

    const countryList = await responseFor(origin, tokenA, '/api/countries');
    assert.equal(countryList.status, 200);
    assert.deepEqual(
      ((await countryList.json()) as Array<{ id: number }>).map(({ id }) => id),
      [countryA.id],
    );
    assert.equal((await responseFor(origin, adminToken, '/api/countries')).status, 403);
    assert.equal((await responseFor(origin, tokenA, `/api/countries/${countryB.id}`)).status, 404);
    assert.equal((await responseFor(origin, tokenA, `/api/countries/${countryA.id}`)).status, 200);
    assert.equal(
      (
        await responseFor(origin, tokenA, `/api/countries/${countryB.id}`, 'PUT', {
          nomPays: 'Altéré',
        })
      ).status,
      404,
    );
    assert.equal(
      (await responseFor(origin, tokenA, `/api/countries/${countryB.id}`, 'DELETE')).status,
      404,
    );
    assert.equal(
      (await responseFor(origin, tokenA, `/api/warehouses/${warehouseB1.id}`)).status,
      404,
    );
    assert.equal(
      (
        await responseFor(origin, tokenA, `/api/warehouses/${warehouseB1.id}`, 'PATCH', {
          nomEntrepot: 'Altéré',
        })
      ).status,
      404,
    );
    assert.equal(
      (await responseFor(origin, tokenA, `/api/warehouses/${warehouseB1.id}`, 'DELETE')).status,
      404,
    );
    assert.equal(
      (
        await responseFor(origin, tokenA, `/api/resources/${resourceB.id}`, 'PUT', {
          nom: 'Altéré',
        })
      ).status,
      404,
    );
    assert.equal(
      (await responseFor(origin, tokenA, `/api/resources/${resourceB.id}`, 'DELETE')).status,
      404,
    );
    assert.equal(
      (await responseFor(origin, tokenA, `/api/messages/${messageB.id}/read`, 'PATCH', {})).status,
      404,
    );
    assert.equal(
      (
        await responseFor(origin, tokenA, `/api/company/members/${memberB.id}`, 'PATCH', {
          status: 'SUSPENDU',
        })
      ).status,
      404,
    );
    assert.equal((await responseFor(origin, tokenA, `/api/shipments/${shipmentB.id}`)).status, 404);
    assert.equal(
      (
        await responseFor(origin, tokenA, `/api/shipments/${shipmentB.id}`, 'PUT', {
          referenceCargaison: 'changed-reference',
        })
      ).status,
      404,
    );
    assert.equal(
      (await responseFor(origin, tokenA, `/api/shipments/${shipmentB.id}`, 'DELETE')).status,
      404,
    );
    assert.equal((await responseFor(origin, tokenA, '/api/admin/companies')).status, 403);
    assert.equal((await responseFor(origin, adminToken, '/api/admin/companies')).status, 200);
    const invalidCreate = await responseFor(origin, tokenA, '/api/countries', 'POST', {
      nomPays: 4,
    });
    assert.equal(invalidCreate.status, 400);
    assert.equal((await invalidCreate.json()).error.code, 'VALIDATION_ERROR');

    assert.equal(
      (await prisma.country.findUniqueOrThrow({ where: { id: countryB.id } })).nomPays,
      'Pays B',
    );
    assert.equal(
      (await prisma.resource.findUniqueOrThrow({ where: { id: resourceB.id } })).nom,
      'Ressource B',
    );
    assert.equal(
      (await prisma.user.findUniqueOrThrow({ where: { id: memberB.id } })).status,
      'ACTIF',
    );

    const loginResponse = await fetch(new URL('/api/auth/login', origin), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ identifier: presidentA.username, password: 'integration-password-a' }),
    });
    assert.equal(loginResponse.status, 200);
    const loginBody = (await loginResponse.json()) as { token: string };
    const claims = jwt.verify(loginBody.token, env.JWT_SECRET, { algorithms: ['HS256'] });
    assert.ok(
      typeof claims !== 'string' &&
        typeof claims.exp === 'number' &&
        typeof claims.iat === 'number',
    );
    assert.ok(claims.exp - claims.iat <= 8 * 60 * 60);

    await prisma.user.update({ where: { id: presidentA.id }, data: { status: 'SUSPENDU' } });
    assert.equal((await responseFor(origin, tokenA, '/api/countries')).status, 401);
    await prisma.user.update({ where: { id: presidentA.id }, data: { status: 'ACTIF' } });
  } finally {
    if (server?.listening) {
      await new Promise<void>((resolve, reject) =>
        server?.close((error) => (error ? reject(error) : resolve())),
      );
    }
    if (companyIds.length) await removeFixtures(companyIds);
    if (systemUserIds.length)
      await prisma.user.deleteMany({ where: { id: { in: systemUserIds } } });
    await prisma.$disconnect();
  }
});
