import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { signal } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin.guard';
import { companyRoleGuard } from './company-role.guard';
import { tenantGuard } from './tenant.guard';

describe('authGuard', () => {
  it('sends anonymous users to login with the requested URL', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { session: signal(null) } }],
    });

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/pays/4/modifier' } as never),
    );
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe(
      '/login?returnUrl=%2Fpays%2F4%2Fmodifier',
    );
  });
});

describe('role and tenant guards', () => {
  it('allows administrators into admin routes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { user: () => ({ role: 'ADMIN', companyId: null }) },
        },
      ],
    });
    const allowed = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    expect(allowed).toBe(true);
  });

  it('redirects non-administrators away from admin routes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: () => ({ role: 'PDG', companyId: 4 }) } },
      ],
    });
    const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/overview');
  });

  it('only allows PDG users into company approval routes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: () => ({ role: 'CHEF_EQUIPE', companyId: 4 }) } },
      ],
    });
    const result = TestBed.runInInjectionContext(() => companyRoleGuard({} as never, {} as never));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/pays');
  });

  it('redirects an authenticated user without a tenant to the admin area', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: () => ({ role: 'PDG', companyId: null }) } },
      ],
    });
    const result = TestBed.runInInjectionContext(() => tenantGuard({} as never, {} as never));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/admin');
  });
});
