import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro } from '../../utils/erro';

export interface Mecanico {
  id?: number;
  nome: string;
  especialidade?: string;
  telefone?: string;
}

@Component({
  selector: 'app-mecanicos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mecanicos.html'
})
export class Mecanicos implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API_URL = environment.apiUrl;

  mecanicos: Mecanico[] = [];
  perfilLogado: string | null = '';
  mecanicoEmEdicaoId: number | null = null;

  mecanicoForm: Mecanico = {
    nome: '',
    especialidade: '',
    telefone: ''
  };

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.carregarMecanicos();
  }

  carregarMecanicos(): void {
    this.http.get<Mecanico[]>(`${this.API_URL}/mecanicos`).subscribe({
      next: (dados) => {
        this.mecanicos = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar mecânicos:', err)
    });
  }

  salvarMecanico(): void {
    if (!this.mecanicoForm.nome.trim()) {
      alert('Por favor, insira o nome do mecânico.');
      return;
    }

    const payload = {
      ...(this.mecanicoEmEdicaoId ? { id: Number(this.mecanicoEmEdicaoId) } : {}),
      ...this.mecanicoForm
    };

    if (this.mecanicoEmEdicaoId) {
      this.http.put(`${this.API_URL}/mecanicos/${this.mecanicoEmEdicaoId}`, payload).subscribe({
        next: () => {
          alert('Mecânico atualizado com sucesso!');
          this.resetarFormulario();
          this.carregarMecanicos();
        },
        error: (err) => alert('Erro ao atualizar mecânico: ' + mensagemErro(err))
      });
    } else {
      this.http.post(`${this.API_URL}/mecanicos`, payload).subscribe({
        next: () => {
          alert('Mecânico cadastrado com sucesso!');
          this.resetarFormulario();
          this.carregarMecanicos();
        },
        error: (err) => alert('Erro ao cadastrar mecânico: ' + mensagemErro(err))
      });
    }
  }

  prepararEdicao(mecanico: Mecanico): void {
    if (!mecanico.id) return;
    this.mecanicoEmEdicaoId = mecanico.id;
    this.mecanicoForm = {
      nome: mecanico.nome,
      especialidade: mecanico.especialidade || '',
      telefone: mecanico.telefone || ''
    };
    this.cdr.detectChanges();
  }

  deletarMecanico(id?: number): void {
    if (!id) return;
    if (confirm('Tem certeza que deseja excluir este mecânico?')) {
      this.http.delete(`${this.API_URL}/mecanicos/${id}`).subscribe({
        next: () => {
          alert('Mecânico excluído!');
          this.carregarMecanicos();
        },
        error: (err) => alert('Não foi possível excluir o mecânico: ' + mensagemErro(err))
      });
    }
  }

  resetarFormulario(): void {
    this.mecanicoEmEdicaoId = null;
    this.mecanicoForm = { nome: '', especialidade: '', telefone: '' };
    this.cdr.detectChanges();
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}