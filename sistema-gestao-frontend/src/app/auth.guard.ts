import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');
  const logado = localStorage.getItem('logado');

  if (token && token !== 'undefined' && token !== 'null' && logado === 'true') {
    return true;
  }

  return router.createUrlTree(['/login']);
};