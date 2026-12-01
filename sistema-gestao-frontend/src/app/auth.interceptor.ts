import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Se o backend recusar o token (expirado/inválido) fora da tela de login
      if (error.status === 401 && !req.url.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('logado');
        localStorage.removeItem('perfil');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};