import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { AuthResponse, AuthUser } from './auth.models';

const user: AuthUser = {
  id: 7,
  nomComplet: 'Saber Nsiri',
  username: 'saber',
  email: 'saber@example.test',
  role: 'PDG',
  status: 'ACTIF',
  companyId: 3,
};
const session: AuthResponse = { token: 'test-token', user };

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('stores the authenticated session in its signal and clears it on logout', () => {
    expect(service.session()).toBeNull();
    service.login('saber', 'password').subscribe();
    http.expectOne('/api/auth/login').flush(session);

    expect(service.session()).toEqual(session);
    expect(service.user()).toEqual(user);
    service.logout();
    expect(service.session()).toBeNull();
    expect(service.user()).toBeNull();
  });
});
