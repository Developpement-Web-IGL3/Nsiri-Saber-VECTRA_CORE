import { z } from 'zod';

export const taskStatuses = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'] as const;
export const taskPriorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const;

export const createTaskSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(2000).optional(),
    dueAt: z.iso.datetime({ offset: true }).transform((value) => new Date(value)),
    assignedToId: z.number().int().positive(),
    priority: z.enum(taskPriorities).default('NORMAL'),
  })
  .strict();

export const updateTaskStatusSchema = z.object({ status: z.enum(taskStatuses) }).strict();

export const taskIdParamsSchema = z.object({ id: z.coerce.number().int().positive() });

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type TaskStatus = (typeof taskStatuses)[number];
