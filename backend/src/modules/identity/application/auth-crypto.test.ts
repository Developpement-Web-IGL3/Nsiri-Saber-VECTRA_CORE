import assert from 'node:assert/strict';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';

process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';
process.env['JWT_SECRET'] ??= 'security-unit-test-secret-with-at-least-32-characters';
process.env['JWT_EXPIRES_IN'] ??= '8h';

const [{ hashPassword, verifyPassword, issueAuthToken }, { env }] = await Promise.all([
  import('./auth-crypto.js'),
  import('../../../config/env.js'),
]);

test('password hashing is salted and only the matching password verifies', async () => {
  const firstHash = await hashPassword('long-test-password');
  const secondHash = await hashPassword('long-test-password');
  assert.match(firstHash, /^\$2[aby]\$12\$/);
  assert.notEqual(firstHash, secondHash);
  assert.equal(await verifyPassword('long-test-password', firstHash), true);
  assert.equal(await verifyPassword('different-password', firstHash), false);
});

test('JWTs use HS256, bind the current identity claims, and expire at configured duration', () => {
  const token = issueAuthToken({ id: 42, role: 'PDG', companyId: 9 });
  const claims = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  assert.ok(typeof claims !== 'string');
  assert.equal(claims.sub, '42');
  assert.equal(claims.role, 'PDG');
  assert.equal(claims.companyId, 9);
  assert.ok(typeof claims.iat === 'number' && typeof claims.exp === 'number');
  assert.equal(claims.exp - claims.iat, 8 * 60 * 60);
});
