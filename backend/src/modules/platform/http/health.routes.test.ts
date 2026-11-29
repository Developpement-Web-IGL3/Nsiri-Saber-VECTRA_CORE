import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import express from 'express';

process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';
process.env['JWT_SECRET'] ??= 'unit-test-secret-with-at-least-32-characters';
process.env['FRONTEND_ORIGIN'] ??= 'http://localhost:4200';

const { createHealthRouter } = await import('./health.routes.js');

async function withHealthServer(
  checkDatabase: () => Promise<unknown>,
  run: (baseUrl: string) => Promise<void>,
) {
  const app = express();
  app.use('/health/', createHealthRouter(checkDatabase));
  const server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

test('health reports database availability without exposing probe failures', async () => {
  await withHealthServer(
    async () => 1,
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/health/`);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { status: 'ok', database: 'connected' });
    },
  );

  await withHealthServer(
    async () => {
      throw new Error('private database connection details');
    },
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/health/`);
      assert.equal(response.status, 503);
      assert.deepEqual(await response.json(), { status: 'unavailable', database: 'disconnected' });
    },
  );
});
