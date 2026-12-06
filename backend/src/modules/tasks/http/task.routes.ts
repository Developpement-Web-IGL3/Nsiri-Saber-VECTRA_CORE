import { Router, type Response } from 'express';
import { ApplicationError } from '../../../shared/application-error.js';
import { requireAuth, requireRoles } from '../../identity/index.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import {
  createTask,
  listTaskAssignees,
  listTasks,
  updateAssignedTaskStatus,
} from '../application/task.service.js';
import {
  createTaskSchema,
  taskIdParamsSchema,
  updateTaskStatusSchema,
} from '../domain/task.schemas.js';

export const taskRouter = Router();
taskRouter.use(requireAuth);

function userFor(response: Response): AuthenticatedUser {
  const user = response.locals.authUser as AuthenticatedUser | undefined;
  if (!user?.companyId) {
    throw new ApplicationError(403, 'COMPANY_REQUIRED', "Un compte d'entreprise est requis.");
  }
  return user;
}

taskRouter.get('/assignees', requireRoles('CHEF_EQUIPE'), async (_request, response, next) => {
  try {
    const user = userFor(response);
    response.json(await listTaskAssignees(user.companyId!));
  } catch (error) {
    next(error);
  }
});

taskRouter.get('/', requireRoles('CHEF_EQUIPE', 'EMPLOYE'), async (_request, response, next) => {
  try {
    const user = userFor(response);
    response.json(await listTasks(user.companyId!, user));
  } catch (error) {
    next(error);
  }
});

taskRouter.post('/', requireRoles('CHEF_EQUIPE'), async (request, response, next) => {
  const body = createTaskSchema.safeParse(request.body);
  if (!body.success) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données de la tâche invalides.',
        details: body.error.flatten(),
      },
    });
  }
  try {
    const user = userFor(response);
    response.status(201).json(await createTask(user.companyId!, user.id, body.data));
  } catch (error) {
    next(error);
  }
});

taskRouter.patch('/:id/status', requireRoles('EMPLOYE'), async (request, response, next) => {
  const params = taskIdParamsSchema.safeParse(request.params);
  if (!params.success) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  }
  const body = updateTaskStatusSchema.safeParse(request.body);
  if (!body.success) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'État de la tâche invalide.',
        details: body.error.flatten(),
      },
    });
  }
  try {
    const user = userFor(response);
    response.json(
      await updateAssignedTaskStatus(params.data.id, user.companyId!, user.id, body.data.status),
    );
  } catch (error) {
    next(error);
  }
});
