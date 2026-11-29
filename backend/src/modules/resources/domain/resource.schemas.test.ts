import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';
process.env['JWT_SECRET'] ??= 'unit-test-secret-with-at-least-32-characters';
process.env['FRONTEND_ORIGIN'] ??= 'http://localhost:4200';
import {
  createResourceSchema,
  resourceIdParamsSchema,
  updateResourceSchema,
} from './resource.schemas.js';
const { resourceTenantWhere, resourceIdWhere } = await import('../application/resource.service.js');
const { requireRoles } = await import('../../identity/http/auth.middleware.js');

describe('resource request schemas and tenant access', () => {
  it('applies resource defaults and accepts optional descriptive fields', () => {
    assert.deepEqual(
      createResourceSchema.parse({ nom: 'Terminal mobile', categorie: 'Informatique' }),
      {
        nom: 'Terminal mobile',
        categorie: 'Informatique',
        quantite: 1,
        unite: 'unité',
        statut: 'DISPONIBLE',
      },
    );
    assert.equal(
      createResourceSchema.safeParse({
        nom: 'Chaise',
        categorie: 'Mobilier',
        description: null,
        emplacement: null,
      }).success,
      true,
    );
  });

  it('enforces documented field and quantity boundaries and rejects client tenant fields', () => {
    assert.equal(createResourceSchema.safeParse({ nom: 'A', categorie: 'IT' }).success, false);
    assert.equal(
      createResourceSchema.safeParse({ nom: 'Valid', categorie: 'IT', quantite: -1 }).success,
      false,
    );
    assert.equal(
      createResourceSchema.safeParse({ nom: 'Valid', categorie: 'IT', quantite: 1_000_001 })
        .success,
      false,
    );
    assert.equal(
      createResourceSchema.safeParse({ nom: 'Valid', categorie: 'IT', companyId: 900 }).success,
      false,
    );
    assert.equal(
      createResourceSchema.safeParse({ nom: 'Valid', categorie: 'IT', statut: 'ARCHIVEE' }).success,
      false,
    );
  });

  it('requires a non-empty partial update and validates identifiers', () => {
    assert.deepEqual(updateResourceSchema.parse({ statut: 'MAINTENANCE' }), {
      statut: 'MAINTENANCE',
    });
    assert.equal(updateResourceSchema.safeParse({}).success, false);
    assert.equal(resourceIdParamsSchema.safeParse({ id: '6' }).success, true);
    assert.equal(resourceIdParamsSchema.safeParse({ id: '0' }).success, false);
  });

  it('scopes every resource lookup to the authenticated company', () => {
    assert.deepEqual(resourceTenantWhere(24), { companyId: 24 });
    assert.deepEqual(resourceIdWhere(7, 24), { id: 7, companyId: 24 });
  });

  it('allows active company roles and rejects system administrators', () => {
    const access = requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE');
    const makeResponse = (role: 'PDG' | 'CHEF_EQUIPE' | 'EMPLOYE' | 'ADMIN') => ({
      locals: {
        authUser: { id: 8, role, status: 'ACTIF', companyId: role === 'ADMIN' ? null : 24 },
      },
      statusCode: 200,
      status(code: number) {
        this.statusCode = code;
        return this;
      },
      json(_body: unknown) {
        void _body;
        return this;
      },
    });
    for (const role of ['PDG', 'CHEF_EQUIPE', 'EMPLOYE'] as const) {
      let continued = false;
      access(
        {} as never,
        makeResponse(role) as never,
        (() => {
          continued = true;
        }) as never,
      );
      assert.equal(continued, true);
    }
    let continued = false;
    const response = makeResponse('ADMIN');
    access(
      {} as never,
      response as never,
      (() => {
        continued = true;
      }) as never,
    );
    assert.equal(continued, false);
    assert.equal(response.statusCode, 403);
  });
});
