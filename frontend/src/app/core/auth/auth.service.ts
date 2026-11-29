import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import {
  AuthResponse,
  AuthSession,
  AuthUser,
  RegistrationResponse,
  SignupCompany,
} from './auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly currentSession = signal<AuthSession | null>(null);
  readonly session = this.currentSession.asReadonly();
  readonly user = () => this.currentSession()?.user ?? null;

  companies(): Observable<SignupCompany[]> {
    return this.http.get<SignupCompany[]>('/api/auth/companies');
  }

  login(identifier: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/login', { identifier, password })
      .pipe(tap((session) => this.currentSession.set(session)));
  }

  register(payload: {
    nomComplet: string;
    username: string;
    email: string;
    password: string;
    role: Exclude<AuthUser['role'], 'ADMIN'>;
    companyId: number;
  }): Observable<RegistrationResponse> {
    return this.http.post<RegistrationResponse>('/api/auth/register', payload).pipe(
      tap((result) => {
        if (result.token) this.currentSession.set({ token: result.token, user: result.user });
      }),
    );
  }

  logout(): void {
    this.currentSession.set(null);
  }
}
