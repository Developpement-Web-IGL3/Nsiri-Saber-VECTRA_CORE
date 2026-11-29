import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
process.env['DATABASE_URL'] ??= 'postgresql://vectra:test@localhost:5432/vectra_test';
process.env['JWT_SECRET'] ??= 'unit-test-secret-with-at-least-32-characters';
process.env['FRONTEND_ORIGIN'] ??= 'http://localhost:4200';
import { teamMemberParamsSchema, updateTeamMemberSchema } from './team.schemas.js';
const { teamMemberListWhere, teamMemberUpdateWhere } =
  await import('../application/team.service.js');
const { requireRoles } = await import('../../identity/http/auth.middleware.js');

describe('team approval request schemas', () => {
  it('accepts positive member identifiers', () => {
    assert.equal(teamMemberParamsSchema.safeParse({ id: '12' }).success, true);
    assert.equal(teamMemberParamsSchema.safeParse({ id: '0' }).success, false);
    assert.equal(teamMemberParamsSchema.safeParse({ id: 'abc' }).success, false);
  });

  it('accepts only explicit activation or suspension status changes', () => {
    assert.deepEqual(updateTeamMemberSchema.parse({ status: 'ACTIF' }), { status: 'ACTIF' });
    assert.deepEqual(updateTeamMemberSchema.parse({ status: 'SUSPENDU' }), { status: 'SUSPENDU' });
    assert.equal(updateTeamMemberSchema.safeParse({ status: 'EN_ATTENTE' }).success, false);
    assert.equal(updateTeamMemberSchema.safeParse({ status: 'ACTIF', role: 'PDG' }).success, false);
    assert.equal(updateTeamMemberSchema.safeParse({ role: 'PDG' }).success, false);
  });

  it('scopes listing and updates to the president company and excludes the president', () => {
    assert.deepEqual(teamMemberListWhere(21, 8), { companyId: 21, id: { not: 8 } });
    assert.deepEqual(teamMemberUpdateWhere(21, 14), { companyId: 21, id: 14 });
  });

  it('allows PDG requests and rejects other company roles', () => {
    const access = requireRoles('PDG');
    let allowed = false;
    const next = () => {
      allowed = true;
    };
    const makeResponse = (role: 'PDG' | 'CHEF_EQUIPE') => ({
      locals: { authUser: { id: 8, role, status: 'ACTIF', companyId: 21 } },
      statusCode: 200,
      body: undefined as unknown,
      status(code: number) {
        this.statusCode = code;
        return this;
      },
      json(body: unknown) {
        this.body = body;
        return this;
      },
    });

    access({} as never, makeResponse('PDG') as never, next as never);
    assert.equal(allowed, true);
    allowed = false;
    const response = makeResponse('CHEF_EQUIPE');
    access({} as never, response as never, next as never);
    assert.equal(allowed, false);
    assert.equal(response.statusCode, 403);
  });
});
