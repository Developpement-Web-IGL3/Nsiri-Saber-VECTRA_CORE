import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export interface ApiError extends Error {
  status: number;
  code?: string;
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(AuthService).session();
  const authenticated = session
    ? request.clone({ setHeaders: { Authorization: `Bearer ${session.token}` } })
    : request;

  return next(authenticated).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const body = error.error as { error?: { message?: string; code?: string } } | null;
        const normalized = new Error(
          body?.error?.message ?? 'Le service est momentanément indisponible.',
        ) as ApiError;
        normalized.status = error.status;
        normalized.code = body?.error?.code;
        return throwError(() => normalized);
      }
      return throwError(() => error);
    }),
  );
};
