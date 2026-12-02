import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const taskRoleGuard: CanActivateFn = () => {
  const user = inject(AuthService).user();
  const router = inject(Router);
  if (!user) return router.createUrlTree(['/login']);
  return user.companyId !== null && ['CHEF_EQUIPE', 'EMPLOYE'].includes(user.role)
    ? true
    : router.createUrlTree(['/overview']);
};
