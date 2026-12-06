import { Router, type Response } from 'express';
import { ApplicationError } from '../../../shared/application-error.js';
import { requireAuth, requireRoles } from '../../identity/index.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import {
  countryIdParamsSchema,
  countryWarehousesParamsSchema,
  createCountrySchema,
  updateCountrySchema,
} from '../domain/country.schemas.js';
import {
  createCountry,
  deleteCountry,
  getCountry,
  listCountries,
  updateCountry,
} from '../application/country.service.js';
import { listWarehousesByCountry } from '../../warehouses/index.js';

export const countryRouter = Router();
countryRouter.use(requireAuth);

function companyIdFor(response: Response): number {
  const user = response.locals.authUser as AuthenticatedUser | undefined;
  if (!user?.companyId)
    throw new ApplicationError(403, 'COMPANY_REQUIRED', 'Un compte d’entreprise est requis.');
  return user.companyId;
}

function authenticatedUserFor(response: Response): AuthenticatedUser {
  const user = response.locals.authUser as AuthenticatedUser | undefined;
  if (!user?.companyId)
    throw new ApplicationError(403, 'COMPANY_REQUIRED', 'Un compte d’entreprise est requis.');
  return user;
}

countryRouter.get(
  '/',
  requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'),
  async (_request, response, next) => {
    try {
      response.json(await listCountries(companyIdFor(response)));
    } catch (error) {
      next(error);
    }
  },
);

countryRouter.post('/', requireRoles('PDG'), async (request, response, next) => {
  const parsed = createCountrySchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.status(201).json(await createCountry(companyIdFor(response), parsed.data));
  } catch (error) {
    next(error);
  }
});

countryRouter.get(
  '/:countryId/warehouses',
  requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'),
  async (request, response, next) => {
    const parsed = countryWarehousesParamsSchema.safeParse(request.params);
    if (!parsed.success)
      return response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Identifiant invalide.',
          details: parsed.error.flatten(),
        },
      });
    try {
      const user = authenticatedUserFor(response);
      response.json(await listWarehousesByCountry(parsed.data.countryId, user.companyId!, user));
    } catch (error) {
      next(error);
    }
  },
);

countryRouter.get(
  '/:id',
  requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'),
  async (request, response, next) => {
    const parsed = countryIdParamsSchema.safeParse(request.params);
    if (!parsed.success)
      return response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Identifiant invalide.',
          details: parsed.error.flatten(),
        },
      });
    try {
      response.json(await getCountry(parsed.data.id, companyIdFor(response)));
    } catch (error) {
      next(error);
    }
  },
);

countryRouter.put('/:id', requireRoles('PDG'), async (request, response, next) => {
  const params = countryIdParamsSchema.safeParse(request.params);
  if (!params.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  const parsed = updateCountrySchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.json(await updateCountry(params.data.id, companyIdFor(response), parsed.data));
  } catch (error) {
    next(error);
  }
});

countryRouter.delete('/:id', requireRoles('PDG'), async (request, response, next) => {
  const parsed = countryIdParamsSchema.safeParse(request.params);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.json(await deleteCountry(parsed.data.id, companyIdFor(response)));
  } catch (error) {
    next(error);
  }
});
