import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro } from '../../utils/erro';

interface Cliente {
  id?: number;
  nome: string;
  telefone: string;
  email: string;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API = `${environment.apiUrl}/clientes`;

  clientes: Cliente[] = [];
  perfilLogado: string | null = '';

  clienteForm: Cliente = {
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
    this.http.get<Cliente[]>(this.API).subscribe({
      next: (dados) => {
        this.clientes = dados;
        this.cdr.detectChanges();
      },
      error: (erro) => console.error('Erro ao carregar clientes:', erro)
    });
  }

  salvar(): void {
    if (!this.clienteForm.nome.trim()) {
      alert('Por favor, preencha o nome do cliente!');
      return;
    }

    const requisicao = this.clienteForm.id
      ? this.http.put(`${this.API}/${this.clienteForm.id}`, this.clienteForm)
      : this.http.post(this.API, this.clienteForm);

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

  prepararEdicao(cliente: Cliente): void {
    this.clienteForm = {
      id: cliente.id,
      nome: cliente.nome,
      telefone: cliente.telefone || '',
      email: cliente.email || ''
    };
  }

  deletar(id?: number): void {
    if (!id) return;
    if (confirm('Deseja realmente excluir este cliente?')) {
      this.http.delete(`${this.API}/${id}`).subscribe({
        next: () => this.carregar(),
        error: (erro) => alert('Não foi possível excluir o cliente: ' + mensagemErro(erro))
      });
    }
  }

  limparFormulario(): void {
    this.clienteForm = {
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