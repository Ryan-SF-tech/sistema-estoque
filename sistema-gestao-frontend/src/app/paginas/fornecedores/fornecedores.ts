import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router} from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro } from '../../utils/erro';

interface Fornecedor {
  id?: number;
  nome: string;
  telefone: string;
  email: string;
}

@Component({
  selector: 'app-fornecedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './fornecedores.html',
  styleUrl: './fornecedores.css'
})
export class Fornecedores implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API = `${environment.apiUrl}/fornecedores`;

  fornecedores: Fornecedor[] = [];
  perfilLogado: string | null = '';

  fornecedorForm: Fornecedor = {
    nome: '',
    telefone: '',
    email: ''
  };

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.carregar();
  }

  carregar(): void {
    this.http.get<Fornecedor[]>(this.API).subscribe({
      next: (dados) => {
        this.fornecedores = dados;
        this.cdr.detectChanges();
      },
      error: (erro) => console.error('Erro ao carregar fornecedores:', erro)
    });
  }

  salvar(): void {
    if (!this.fornecedorForm.nome.trim()) {
      alert('Por favor, preencha o nome do fornecedor!');
      return;
    }

    const requisicao = this.fornecedorForm.id
      ? this.http.put(`${this.API}/${this.fornecedorForm.id}`, this.fornecedorForm)
      : this.http.post(this.API, this.fornecedorForm);

    requisicao.subscribe({
      next: () => {
        this.limparFormulario();
        this.carregar();
      },
      error: (err) => {
        alert('Erro ao salvar: ' + mensagemErro(err));
      }
    });
  }

  prepararEdicao(fornecedor: Fornecedor): void {
    this.fornecedorForm = {
      id: fornecedor.id,
      nome: fornecedor.nome,
      telefone: fornecedor.telefone || '',
      email: fornecedor.email || ''
    };
  }

  deletar(id?: number): void {
    if (!id) return;
    if (confirm('Deseja realmente excluir este fornecedor?')) {
      this.http.delete(`${this.API}/${id}`).subscribe({
        next: () => this.carregar(),
        error: (erro) => alert('Não foi possível excluir o fornecedor: ' + mensagemErro(erro))
      });
    }
  }

  limparFormulario(): void {
    this.fornecedorForm = {
      nome: '',
      telefone: '',
      email: ''
    };
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}