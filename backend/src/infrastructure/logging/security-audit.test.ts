import assert from 'node:assert/strict';
import { test } from 'node:test';
import { logSecurityEvent } from './security-audit.js';

test('security audit events contain allowlisted metadata without credentials or personal data', () => {
  const logs: string[] = [];
  const originalInfo = console.info;
  console.info = (message?: unknown) => logs.push(String(message));
  try {
    logSecurityEvent({
      event: 'admin.user.updated',
      changedFields: ['role', 'status'],
    });
  } finally {
    console.info = originalInfo;
  }

  assert.equal(logs.length, 1);
  const entry = JSON.parse(logs[0] ?? '{}') as Record<string, unknown>;
  assert.deepEqual(entry, {
    level: 'info',
    event: 'admin.user.updated',
    changedFields: ['role', 'status'],
  });
  assert.equal('email' in entry, false);
  assert.equal('actorId' in entry, false);
  assert.equal('targetUserId' in entry, false);
  assert.equal('password' in entry, false);
  assert.equal('token' in entry, false);
});
