import { Router, type Response } from 'express';
import { ApplicationError } from '../../../shared/application-error.js';
import { requireAuth, requireRoles } from '../../identity/index.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import {
  createShipmentSchema,
  shipmentIdParamsSchema,
  shipmentListQuerySchema,
  updateShipmentSchema,
} from '../domain/shipment.schemas.js';
import {
  createShipment,
  deleteShipment,
  getShipment,
  listShipments,
  updateShipment,
} from '../application/shipment.service.js';

export const shipmentRouter = Router();
shipmentRouter.use(requireAuth, requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'));

function userFor(response: Response): AuthenticatedUser {
  const user = response.locals.authUser as AuthenticatedUser | undefined;
  if (!user?.companyId)
    throw new ApplicationError(403, 'COMPANY_REQUIRED', "Un compte d'entreprise est requis.");
  return user;
}

shipmentRouter.get('/', async (request, response, next) => {
  const query = shipmentListQuerySchema.safeParse(request.query);
  if (!query.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Filtres invalides.',
        details: query.error.flatten(),
      },
    });
  try {
    const user = userFor(response);
    response.json(await listShipments(user.companyId!, user, query.data));
  } catch (error) {
    next(error);
  }
});

shipmentRouter.post('/', async (request, response, next) => {
  const body = createShipmentSchema.safeParse(request.body);
  if (!body.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: body.error.flatten(),
      },
    });
  try {
    const user = userFor(response);
    response.status(201).json(await createShipment(user.companyId!, user, body.data));
  } catch (error) {
    next(error);
  }
});

shipmentRouter.get('/:id', async (request, response, next) => {
  const params = shipmentIdParamsSchema.safeParse(request.params);
  if (!params.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  try {
    const user = userFor(response);
    response.json(await getShipment(params.data.id, user.companyId!, user));
  } catch (error) {
    next(error);
  }
});

shipmentRouter.patch('/:id', async (request, response, next) => {
  const params = shipmentIdParamsSchema.safeParse(request.params);
  if (!params.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  const body = updateShipmentSchema.safeParse(request.body);
  if (!body.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: body.error.flatten(),
      },
    });
  try {
    const user = userFor(response);
    response.json(await updateShipment(params.data.id, user.companyId!, user, body.data));
  } catch (error) {
    next(error);
  }
});

shipmentRouter.delete('/:id', async (request, response, next) => {
  const params = shipmentIdParamsSchema.safeParse(request.params);
  if (!params.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  try {
    const user = userFor(response);
    response.json(await deleteShipment(params.data.id, user.companyId!, user));
  } catch (error) {
    next(error);
  }
});
