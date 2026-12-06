import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTaskSchema, updateTaskStatusSchema } from './task.schemas.js';

test('create task schema validates and normalizes task fields', () => {
  const parsed = createTaskSchema.safeParse({
    title: '  Préparer les expéditions  ',
    description: '  Vérifier les documents  ',
    dueAt: '2027-01-15T16:30:00.000Z',
    assignedToId: 7,
  });

  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.title, 'Préparer les expéditions');
  assert.equal(parsed.data.description, 'Vérifier les documents');
  assert.equal(parsed.data.priority, 'NORMAL');
  assert.equal(parsed.data.dueAt.toISOString(), '2027-01-15T16:30:00.000Z');
});

test('create task schema rejects invalid deadlines, assignees, and extra fields', () => {
  const base = {
    title: 'Préparer les expéditions',
    dueAt: '2027-01-15T16:30:00.000Z',
    assignedToId: 7,
  };

  assert.equal(createTaskSchema.safeParse({ ...base, dueAt: 'demain' }).success, false);
  assert.equal(createTaskSchema.safeParse({ ...base, assignedToId: 0 }).success, false);
  assert.equal(createTaskSchema.safeParse({ ...base, companyId: 4 }).success, false);
});

test('task status updates accept only the defined progress states', () => {
  assert.equal(updateTaskStatusSchema.safeParse({ status: 'IN_PROGRESS' }).success, true);
  assert.equal(updateTaskStatusSchema.safeParse({ status: 'ARCHIVED' }).success, false);
  assert.equal(updateTaskStatusSchema.safeParse({ status: 'DONE', title: 'Edit' }).success, false);
});
