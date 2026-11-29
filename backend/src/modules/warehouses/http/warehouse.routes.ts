import { Router, type Response } from 'express';
import { IdentityError } from '../../identity/application/identity.service.js';
import {
  requireAuth,
  requireRoles,
  type AuthenticatedUser,
} from '../../identity/http/auth.middleware.js';
import { listWarehouseShipments } from '../../shipments/application/shipment.service.js';
import {
  warehouseShipmentParamsSchema,
  warehouseShipmentQuerySchema,
} from '../../shipments/domain/shipment.schemas.js';
import {
  createWarehouseSchema,
  updateWarehouseSchema,
  warehouseAssignmentsSchema,
  warehouseIdParamsSchema,
  warehouseListQuerySchema,
} from '../domain/warehouse.schemas.js';
import {
  archiveWarehouse,
  createWarehouse,
  getWarehouse,
  getWarehouseAssignments,
  listWarehouses,
  setWarehouseAssignments,
  updateWarehouse,
} from '../application/warehouse.service.js';

export const warehouseRouter = Router();
warehouseRouter.use(requireAuth);

function userFor(response: Response): AuthenticatedUser {
  const user = response.locals.authUser as AuthenticatedUser | undefined;
  if (!user?.companyId)
    throw new IdentityError(403, 'COMPANY_REQUIRED', 'Un compte d’entreprise est requis.');
  return user;
}

warehouseRouter.get(
  '/',
  requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'),
  async (request, response, next) => {
    const query = warehouseListQuerySchema.safeParse(request.query);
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
      response.json(await listWarehouses(user.companyId!, user, query.data.paysId));
    } catch (error) {
      next(error);
    }
  },
);

warehouseRouter.post('/', requireRoles('PDG'), async (request, response, next) => {
  const parsed = createWarehouseSchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.status(201).json(await createWarehouse(userFor(response).companyId!, parsed.data));
  } catch (error) {
    next(error);
  }
});

warehouseRouter.get('/:id/assignments', requireRoles('PDG'), async (request, response, next) => {
  const parsed = warehouseIdParamsSchema.safeParse(request.params);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.json(await getWarehouseAssignments(parsed.data.id, userFor(response).companyId!));
  } catch (error) {
    next(error);
  }
});

warehouseRouter.put('/:id/assignments', requireRoles('PDG'), async (request, response, next) => {
  const params = warehouseIdParamsSchema.safeParse(request.params);
  if (!params.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  const body = warehouseAssignmentsSchema.safeParse(request.body);
  if (!body.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Affectations invalides.',
        details: body.error.flatten(),
      },
    });
  try {
    response.json(
      await setWarehouseAssignments(
        params.data.id,
        userFor(response).companyId!,
        body.data.userIds,
      ),
    );
  } catch (error) {
    next(error);
  }
});

warehouseRouter.get(
  '/:id/shipments',
  requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'),
  async (request, response, next) => {
    const params = warehouseShipmentParamsSchema.safeParse({ warehouseId: request.params.id });
    if (!params.success)
      return response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Identifiant invalide.',
          details: params.error.flatten(),
        },
      });
    const query = warehouseShipmentQuerySchema.safeParse(request.query);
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
      response.json(
        await listWarehouseShipments(params.data.warehouseId, user.companyId!, user, query.data),
      );
    } catch (error) {
      next(error);
    }
  },
);

warehouseRouter.get(
  '/:id',
  requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'),
  async (request, response, next) => {
    const parsed = warehouseIdParamsSchema.safeParse(request.params);
    if (!parsed.success)
      return response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Identifiant invalide.',
          details: parsed.error.flatten(),
        },
      });
    try {
      const user = userFor(response);
      response.json(await getWarehouse(parsed.data.id, user.companyId!, user));
    } catch (error) {
      next(error);
    }
  },
);

warehouseRouter.patch('/:id', requireRoles('PDG'), async (request, response, next) => {
  const params = warehouseIdParamsSchema.safeParse(request.params);
  if (!params.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  const body = updateWarehouseSchema.safeParse(request.body);
  if (!body.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: body.error.flatten(),
      },
    });
  try {
    response.json(await updateWarehouse(params.data.id, userFor(response).companyId!, body.data));
  } catch (error) {
    next(error);
  }
});

warehouseRouter.delete('/:id', requireRoles('PDG'), async (request, response, next) => {
  const parsed = warehouseIdParamsSchema.safeParse(request.params);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.json(await archiveWarehouse(parsed.data.id, userFor(response).companyId!));
  } catch (error) {
    next(error);
  }
});
