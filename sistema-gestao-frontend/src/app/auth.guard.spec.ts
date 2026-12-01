import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';

describe('authGuard - Proteção de Rotas', () => {
  const mockRoute = {} as ActivatedRouteSnapshot;
  const mockState = {} as RouterStateSnapshot;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('deve bloquear o acesso e redirecionar para /login quando não houver token', () => {
    const resultado = TestBed.runInInjectionContext(() =>
      authGuard(mockRoute, mockState)
    );

    expect(resultado instanceof UrlTree).toBe(true);
    expect((resultado as UrlTree).toString()).toBe('/login');
  });

  it('deve bloquear o acesso se o token salvo for inválido ("undefined" ou "null")', () => {
    localStorage.setItem('token', 'undefined');
    localStorage.setItem('logado', 'true');

    const resultado = TestBed.runInInjectionContext(() =>
      authGuard(mockRoute, mockState)
    );

    expect(resultado instanceof UrlTree).toBe(true);
    expect((resultado as UrlTree).toString()).toBe('/login');
  });

  it('deve permitir o acesso quando houver token válido e logado === "true"', () => {
    localStorage.setItem('token', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.token-valido');
    localStorage.setItem('logado', 'true');

    const resultado = TestBed.runInInjectionContext(() =>
      authGuard(mockRoute, mockState)
    );

    expect(resultado).toBe(true);
  });
});