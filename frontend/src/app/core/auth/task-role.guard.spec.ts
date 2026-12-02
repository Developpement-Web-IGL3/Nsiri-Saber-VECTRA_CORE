import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { taskRoleGuard } from './task-role.guard';

describe('taskRoleGuard', () => {
  it('allows team leads and employees but redirects other roles', () => {
    let user: { role: string; companyId: number | null } | null = {
      role: 'CHEF_EQUIPE',
      companyId: 1,
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { user: () => user } }],
    });

    const canActivate = () =>
      TestBed.runInInjectionContext(() => taskRoleGuard({} as never, {} as never));

    expect(canActivate()).toBe(true);
    user = { role: 'EMPLOYE', companyId: 1 };
    expect(canActivate()).toBe(true);
    user = { role: 'PDG', companyId: 1 };
    const redirect = canActivate();
    expect(redirect).toBeInstanceOf(UrlTree);
    if (redirect instanceof UrlTree) {
      expect(TestBed.inject(Router).serializeUrl(redirect)).toBe('/overview');
    }
  });

  it('redirects signed-out users to login', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { user: () => null } }],
    });
    const redirect = TestBed.runInInjectionContext(() => taskRoleGuard({} as never, {} as never));
    expect(redirect).toBeInstanceOf(UrlTree);
    if (redirect instanceof UrlTree) {
      expect(TestBed.inject(Router).serializeUrl(redirect)).toBe('/login');
    }
  });
});
