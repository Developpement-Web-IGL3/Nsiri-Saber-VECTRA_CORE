import { prisma } from '../../../infrastructure/database/prisma-client.js';
import { ApplicationError } from '../../../shared/application-error.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import type { CreateTaskInput, TaskStatus } from '../domain/task.schemas.js';

const taskFields = {
  id: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  dueAt: true,
  createdAt: true,
  updatedAt: true,
  assignedTo: { select: { id: true, nomComplet: true, email: true } },
  createdBy: { select: { id: true, nomComplet: true, email: true } },
} as const;

export async function listTasks(companyId: number, user: AuthenticatedUser) {
  return prisma.task.findMany({
    where: {
      companyId,
      ...(user.role === 'CHEF_EQUIPE' ? { createdById: user.id } : { assignedToId: user.id }),
    },
    select: taskFields,
    orderBy: [{ dueAt: 'asc' }, { id: 'desc' }],
  });
}

export async function listTaskAssignees(companyId: number) {
  return prisma.user.findMany({
    where: { companyId, role: 'EMPLOYE', status: 'ACTIF' },
    select: { id: true, nomComplet: true, email: true },
    orderBy: { nomComplet: 'asc' },
  });
}

export async function createTask(companyId: number, createdById: number, input: CreateTaskInput) {
  const assignee = await prisma.user.findFirst({
    where: {
      id: input.assignedToId,
      companyId,
      role: 'EMPLOYE',
      status: 'ACTIF',
    },
    select: { id: true },
  });
  if (!assignee) {
    throw new ApplicationError(
      404,
      'TASK_ASSIGNEE_NOT_FOUND',
      'Employé actif introuvable dans votre entreprise.',
    );
  }

  return prisma.task.create({
    data: {
      companyId,
      createdById,
      assignedToId: assignee.id,
      title: input.title,
      description: input.description || null,
      dueAt: input.dueAt,
      priority: input.priority,
    },
    select: taskFields,
  });
}

export async function updateAssignedTaskStatus(
  id: number,
  companyId: number,
  assignedToId: number,
  status: TaskStatus,
) {
  const updated = await prisma.task.updateMany({
    where: { id, companyId, assignedToId },
    data: { status },
  });
  if (!updated.count) {
    throw new ApplicationError(404, 'TASK_NOT_FOUND', 'Tâche introuvable dans vos affectations.');
  }

  const task = await prisma.task.findFirst({
    where: { id, companyId, assignedToId },
    select: taskFields,
  });
  if (!task) {
    throw new ApplicationError(404, 'TASK_NOT_FOUND', 'Tâche introuvable dans vos affectations.');
  }
  return task;
}
