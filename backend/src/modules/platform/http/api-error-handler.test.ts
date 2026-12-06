import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import express from 'express';
import { ApplicationError } from '../../../shared/application-error.js';
import { applicationErrorHandler } from './application-error-handler.js';
import { apiErrorHandler } from './api-error-handler.js';

test('unexpected errors return safe JSON and log request metadata without error details', async () => {
  const app = express();
  app.get('/failure', (_request, _response, next) => next(new Error('private database URL')));
  app.get('/business-error', (_request, _response, next) =>
    next(new ApplicationError(409, 'CONFLICT', 'Business conflict.')),
  );
  app.use(applicationErrorHandler);
  app.use(apiErrorHandler);
  const server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');

  const logs: string[] = [];
  const originalError = console.error;
  console.error = (message?: unknown) => logs.push(String(message));
  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/failure`);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), {
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
    });
    assert.equal(logs.length, 1);
    const log = logs[0];
    assert.ok(log);
    assert.match(log, /"event":"request_failed"/);
    assert.match(log, /"method":"GET"/);
    assert.equal(log.includes('private database URL'), false);

    const businessError = await fetch(`http://127.0.0.1:${address.port}/business-error`);
    assert.equal(businessError.status, 409);
    assert.deepEqual(await businessError.json(), {
      error: { code: 'CONFLICT', message: 'Business conflict.' },
    });
  } finally {
    console.error = originalError;
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
