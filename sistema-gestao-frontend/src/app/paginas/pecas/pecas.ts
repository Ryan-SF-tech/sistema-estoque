import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router} from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro } from '../../utils/erro';

interface Categoria {
  id: number;
  nome: string;
}

interface Fornecedor {
  id: number;
  nome: string;
}

interface Peca {
  id?: number;
  nome: string;
  marca: string;
  preco: number | null;
  quantidade: number | null;
  categoriaId?: number | null;
  fornecedorId?: number | null;
  categoria?: Categoria;
  fornecedor?: Fornecedor;
}

@Component({
  selector: 'app-pecas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pecas.html',
  styleUrls: ['./pecas.css']
})
export class Pecas implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API = `${environment.apiUrl}/pecas`;

  todasAsPecas: Peca[] = [];
  categorias: Categoria[] = [];
  fornecedores: Fornecedor[] = [];

  termoBusca: string = '';
  perfilLogado: string | null = '';

  pecaForm: Peca = {
    nome: '',
    marca: '',
    preco: null,
    quantidade: null,
    categoriaId: null,
    fornecedorId: null
  };

  get pecasFiltradas(): Peca[] {
    const texto = this.termoBusca.toLowerCase().trim();
    if (!texto) {
      return this.todasAsPecas;
    }
    return this.todasAsPecas.filter((p) =>
      p.nome.toLowerCase().includes(texto)
    );
  }

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.carregar();
    this.carregarSelects();
  }

  carregar(): void {
    this.http.get<Peca[]>(this.API).subscribe({
      next: (dados) => {
        this.todasAsPecas = dados;
        this.cdr.detectChanges();
      },
      error: (erro) => console.error('Erro ao carregar peças:', erro)
    });
  }

  carregarSelects(): void {
    this.http.get<Categoria[]>(`${environment.apiUrl}/categorias`).subscribe({
      next: (dados) => {
        this.categorias = dados;
        this.cdr.detectChanges();
      },
      error: (erro) => console.error('Erro ao carregar categorias:', erro)
    });

    this.http.get<Fornecedor[]>(`${environment.apiUrl}/fornecedores`).subscribe({
      next: (dados) => {
        this.fornecedores = dados;
        this.cdr.detectChanges();
      },
      error: (erro) => console.error('Erro ao carregar fornecedores:', erro)
    });
  }

  salvar(): void {
    if (
      !this.pecaForm.nome?.trim() ||
      !this.pecaForm.marca?.trim() ||
      this.pecaForm.preco === null ||
      this.pecaForm.quantidade === null ||
      (this.pecaForm.preco as any) === '' ||
      (this.pecaForm.quantidade as any) === ''
    ) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (Number(this.pecaForm.preco) <= 0) {
      alert('O preço deve ser maior que zero.');
      return;
    }

    // Estoque zero é permitido (peça cadastrada mas ainda sem unidades)
    if (Number(this.pecaForm.quantidade) < 0 || !Number.isInteger(Number(this.pecaForm.quantidade))) {
      alert('A quantidade deve ser um número inteiro igual ou maior que zero.');
      return;
    }

    if (!this.pecaForm.categoriaId) {
      alert('Por favor, selecione uma categoria válida.');
      return;
    }

    if (!this.pecaForm.fornecedorId) {
      alert('Por favor, selecione um fornecedor válido.');
      return;
    }

    const payload = {
      ...this.pecaForm,
      preco: Number(this.pecaForm.preco),
      quantidade: Number(this.pecaForm.quantidade),
      categoriaId: Number(this.pecaForm.categoriaId),
      fornecedorId: Number(this.pecaForm.fornecedorId)
    };

    if (this.pecaForm.id) {
      this.http.put(`${this.API}/${this.pecaForm.id}`, payload).subscribe({
        next: () => {
          this.limparFormulario();
          this.carregar();
        },
        error: (err) => alert('Erro ao atualizar peça: ' + mensagemErro(err))
      });
    } else {
      this.http.post(this.API, payload).subscribe({
        next: () => {
          this.limparFormulario();
          this.carregar();
        },
        error: (err) => alert('Erro ao salvar peça: ' + mensagemErro(err))
      });
    }
  }

  editar(peca: Peca): void {
    this.pecaForm = {
      id: peca.id,
      nome: peca.nome,
      marca: peca.marca,
      preco: peca.preco,
      quantidade: peca.quantidade,
      categoriaId: peca.categoria?.id || null,
      fornecedorId: peca.fornecedor?.id || null
    };
  }

  deletar(id?: number): void {
    if (!id) return;
    if (confirm('Deseja realmente excluir esta peça?')) {
      this.http.delete(`${this.API}/${id}`).subscribe({
        next: () => this.carregar(),
        error: (erro) => alert('Não foi possível excluir a peça: ' + mensagemErro(erro))
      });
    }
  }

  limparFormulario(): void {
    this.pecaForm = {
      nome: '',
      marca: '',
      preco: null,
      quantidade: null,
      categoriaId: null,
      fornecedorId: null
    };
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}