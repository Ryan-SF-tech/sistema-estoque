import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro } from '../../utils/erro';

interface Categoria {
  id?: number;
  nome: string;
}

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css'
})
export class Categorias implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API = `${environment.apiUrl}/categorias`;

  categorias: Categoria[] = [];
  categoriaForm: Categoria = { nome: '' };
  perfilLogado: string | null = '';

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.carregar();
  }

  carregar(): void {
    this.http.get<Categoria[]>(this.API).subscribe({
      next: (dados) => {
        this.categorias = dados;
        this.cdr.detectChanges();
      },
      error: (erro) => console.error('Erro ao carregar categorias:', erro)
    });
  }

  salvar(): void {
    if (!this.categoriaForm.nome.trim()) {
      alert('Por favor, preencha o nome da categoria!');
      return;
    }

    const requisicao = this.categoriaForm.id
      ? this.http.put(`${this.API}/${this.categoriaForm.id}`, this.categoriaForm)
      : this.http.post(this.API, this.categoriaForm);

    requisicao.subscribe({
      next: () => {
        this.limparFormulario();
        this.carregar();
      },
      error: (erro) => {
        console.error('Erro ao salvar categoria:', erro);
        alert('Não foi possível salvar a categoria: ' + mensagemErro(erro));
      }
    });
  }

  prepararEdicao(cat: Categoria): void {
    this.categoriaForm = { ...cat };
  }

  deletar(id?: number): void {
    if (!id) return;

    if (confirm('Deseja realmente excluir esta categoria?')) {
      this.http.delete(`${this.API}/${id}`).subscribe({
        next: () => this.carregar(),
        error: (erro) => {
          console.error('Erro ao deletar:', erro);
          alert('Não foi possível excluir a categoria: ' + mensagemErro(erro));
        }
      });
    }
  }

  limparFormulario(): void {
    this.categoriaForm = { nome: '' };
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}