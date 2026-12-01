import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let navegou: unknown[] | null;

  beforeEach(() => {
    navegou = null;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: { navigate: (rota: unknown[]) => (navegou = rota) } }
      ]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('envia o token no cabeçalho Authorization', () => {
    localStorage.setItem('token', 'abc123');

    http.get('/pecas').subscribe();

    const req = httpMock.expectOne('/pecas');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc123');
    req.flush([]);
  });

  it('não envia cabeçalho quando não há token', () => {
    http.get('/pecas').subscribe();

    const req = httpMock.expectOne('/pecas');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('desloga e volta para o login quando a sessão expira (401)', () => {
    localStorage.setItem('token', 'expirado');
    localStorage.setItem('logado', 'true');

    http.get('/pecas').subscribe({ error: () => {} });
    httpMock.expectOne('/pecas').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBeNull();
    expect(navegou).toEqual(['/login']);
  });

  it('mantém o usuário logado quando falta permissão (403)', () => {
    localStorage.setItem('token', 'valido');
    localStorage.setItem('logado', 'true');

    http.get('/usuarios').subscribe({ error: () => {} });
    httpMock.expectOne('/usuarios').flush(null, { status: 403, statusText: 'Forbidden' });

    expect(localStorage.getItem('token')).toBe('valido');
    expect(navegou).toBeNull();
  });
});
