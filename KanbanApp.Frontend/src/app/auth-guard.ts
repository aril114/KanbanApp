import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthService } from './services/auth-service';
import { inject } from '@angular/core';
import { LoginRoute } from './app.routes';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated()) return true;

  return router.createUrlTree([LoginRoute.path]);
};
