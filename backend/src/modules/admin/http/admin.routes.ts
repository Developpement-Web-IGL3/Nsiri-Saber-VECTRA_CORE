import { Router } from 'express';
import {
  createCompany,
  listCompanies,
  listUsers,
  updateUser,
} from '../application/admin.service.js';
import { createCompanySchema, idParamsSchema, updateUserSchema } from '../domain/admin.schemas.js';
import { requireAuth, requireRoles } from '../../identity/http/auth.middleware.js';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRoles('ADMIN'));

adminRouter.get('/companies', async (_request, response, next) => {
  try {
    response.json(await listCompanies());
  } catch (error) {
    next(error);
  }
});

adminRouter.post('/companies', async (request, response, next) => {
  const parsed = createCompanySchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.status(201).json(await createCompany(parsed.data));
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/users', async (_request, response, next) => {
  try {
    response.json(await listUsers());
  } catch (error) {
    next(error);
  }
});

adminRouter.patch('/users/:id', async (request, response, next) => {
  const params = idParamsSchema.safeParse(request.params);
  if (!params.success) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  }
  const body = updateUserSchema.safeParse(request.body);
  if (!body.success) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: body.error.flatten(),
      },
    });
  }
  try {
    response.json(await updateUser(params.data.id, body.data));
  } catch (error) {
    next(error);
  }
});
