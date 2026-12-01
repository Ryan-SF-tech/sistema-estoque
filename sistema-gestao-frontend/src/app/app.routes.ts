import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main-layout/main-layout';
import { authGuard } from './auth.guard';

import { LoginComponent } from './paginas/login/login';
import { Categorias } from './paginas/categorias/categorias';
import { Clientes } from './paginas/clientes/clientes';
import { Fornecedores } from './paginas/fornecedores/fornecedores';
import { Os } from './paginas/os/os';
import { Pecas } from './paginas/pecas/pecas';
import { Relatorios } from './paginas/relatorios/relatorios';
import { Usuarios } from './paginas/usuarios/usuarios';
import { Veiculos } from './paginas/veiculos/veiculos';
import { Vendas } from './paginas/vendas/vendas';
import { Mecanicos } from './paginas/mecanicos/mecanicos';

export const routes: Routes = [
  // 1. Entrou em http://localhost:4200/ -> vai direto para o login
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },

  // 2. Rotas internas protegidas (exigem token gerado no login)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: 'categorias', component: Categorias },
      { path: 'clientes', component: Clientes },
      { path: 'fornecedores', component: Fornecedores },
      { path: 'os', component: Os },
      { path: 'pecas', component: Pecas },
      { path: 'relatorios', component: Relatorios },
      { path: 'usuarios', component: Usuarios },
      { path: 'veiculos', component: Veiculos },
      { path: 'vendas', component: Vendas },
      { path: 'mecanicos', component: Mecanicos }
    ]
  },

  // 3. Qualquer URL inválida volta para o login
  { path: '**', redirectTo: 'login' }
];