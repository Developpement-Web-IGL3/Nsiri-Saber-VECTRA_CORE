import assert from 'node:assert/strict';
import { test } from 'node:test';
process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';
process.env['JWT_SECRET'] ??= 'unit-test-secret-with-at-least-32-characters';
process.env['FRONTEND_ORIGIN'] ??= 'http://localhost:4200';
import { messageIdParamsSchema, sendMessageSchema } from './message.schemas.js';
const {
  messageInboxWhere,
  messagePeopleWhere,
  messageReadWhere,
  messageRecipientWhere,
  messageSentWhere,
  receivedMessageWhere,
} = await import('../application/message.service.js');

test('message input enforces recipient, subject, and content limits', () => {
  assert.equal(
    sendMessageSchema.safeParse({ recipientId: '4', sujet: '  Bonjour  ', contenu: '  Salut  ' })
      .data?.sujet,
    'Bonjour',
  );
  assert.equal(
    sendMessageSchema.safeParse({ recipientId: 0, sujet: 'Sujet', contenu: 'Texte' }).success,
    false,
  );
  assert.equal(
    sendMessageSchema.safeParse({ recipientId: 4, sujet: ' ', contenu: 'Texte' }).success,
    false,
  );
  assert.equal(
    sendMessageSchema.safeParse({ recipientId: 4, sujet: 's'.repeat(161), contenu: 'Texte' })
      .success,
    false,
  );
  assert.equal(
    sendMessageSchema.safeParse({ recipientId: 4, sujet: 'Sujet', contenu: 'c'.repeat(10_001) })
      .success,
    false,
  );
  assert.equal(
    sendMessageSchema.safeParse({ recipientId: 4, sujet: 'Sujet', contenu: 'Texte', companyId: 9 })
      .success,
    false,
  );
  assert.equal(messageIdParamsSchema.safeParse({ id: '3' }).success, true);
  assert.equal(messageIdParamsSchema.safeParse({ id: '0' }).success, false);
});

test('message queries scope people, folders, sending, and reads to the actor tenant', () => {
  assert.deepEqual(messagePeopleWhere(2, 7), { companyId: 2, status: 'ACTIF', id: { not: 7 } });
  assert.deepEqual(messageInboxWhere(2, 7), { companyId: 2, recipientId: 7 });
  assert.deepEqual(messageSentWhere(2, 7), { companyId: 2, senderId: 7 });
  assert.deepEqual(messageRecipientWhere(8, 2), { id: 8, companyId: 2, status: 'ACTIF' });
  assert.deepEqual(messageReadWhere(9, 2, 7), { id: 9, companyId: 2, recipientId: 7, luAt: null });
  assert.deepEqual(receivedMessageWhere(9, 2, 7), { id: 9, companyId: 2, recipientId: 7 });
});
