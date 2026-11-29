import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Request, Response } from 'express';

process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';
process.env['JWT_SECRET'] ??= 'unit-test-secret-with-at-least-32-characters';
process.env['FRONTEND_ORIGIN'] ??= 'http://localhost:4200';

const { hasValidAccountScope, isActiveAccount } = await import('./auth.middleware.js');

test('only active accounts may use a valid system or company scope', () => {
  assert.equal(isActiveAccount({ status: 'ACTIF' }), true);
  assert.equal(isActiveAccount({ status: 'EN_ATTENTE' }), false);
  assert.equal(isActiveAccount({ status: 'SUSPENDU' }), false);
  assert.equal(hasValidAccountScope({ role: 'ADMIN', companyId: null }), true);
  assert.equal(hasValidAccountScope({ role: 'PDG', companyId: 4 }), true);
  assert.equal(hasValidAccountScope({ role: 'ADMIN', companyId: 4 }), false);
  assert.equal(hasValidAccountScope({ role: 'EMPLOYE', companyId: null }), false);
});

test('authentication rejects missing, malformed, and invalid bearer tokens before database access', async () => {
  const { requireAuth } = await import('./auth.middleware.js');
  for (const authorization of [
    undefined,
    'Basic invalid',
    'Bearer token extra',
    'Bearer invalid',
  ]) {
    let statusCode = 200;
    let body: unknown;
    const response = {
      locals: {},
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(value: unknown) {
        body = value;
        return this;
      },
    } as unknown as Response;
    await requireAuth({ get: () => authorization } as unknown as Request, response, (() =>
      assert.fail('Invalid tokens must not continue to protected handlers')) as never);
    assert.equal(statusCode, 401);
    assert.ok(body && typeof body === 'object' && 'error' in body);
  }
});
