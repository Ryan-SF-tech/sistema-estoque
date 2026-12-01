import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router} from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro } from '../../utils/erro';

interface Cliente {
  id: number;
  nome: string;
}

interface Veiculo {
  id?: number;
  placa: string;
  marca: string;
  modelo: string;
  ano: number | null;
  cor: string;
  quilometragem: number | null;
  cliente?: Cliente;
}

@Component({
  selector: 'app-veiculos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './veiculos.html',
  styleUrl: './veiculos.css'
})
export class Veiculos implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API_URL = environment.apiUrl;

  clientes: Cliente[] = [];
  veiculos: Veiculo[] = [];
  perfilLogado: string | null = '';

  clienteSelecionadoId: number | null = null;
  veiculoEmEdicaoId: number | null = null;

  veiculoForm: Veiculo = {
    placa: '',
    marca: '',
    modelo: '',
    ano: null,
    cor: '',
    quilometragem: null
  };

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.carregarClientes();
    this.carregarVeiculos();
  }

  carregarClientes(): void {
    this.http.get<Cliente[]>(`${this.API_URL}/clientes`).subscribe({
      next: (dados) => {
        this.clientes = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao buscar clientes:', err)
    });
  }

  carregarVeiculos(): void {
    this.http.get<Veiculo[]>(`${this.API_URL}/veiculos`).subscribe({
      next: (dados) => {
        this.veiculos = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao buscar veículos:', err)
    });
  }

  salvarVeiculo(): void {
    if (!this.clienteSelecionadoId) {
      alert('Selecione um cliente!');
      return;
    }

    if (
      !this.veiculoForm.placa?.trim() ||
      !this.veiculoForm.marca?.trim() ||
      !this.veiculoForm.modelo?.trim() ||
      !this.veiculoForm.ano
    ) {
      alert('Preencha todos os campos obrigatórios: Placa, Marca, Modelo e Ano!');
      return;
    }

    // Inclui o ID no payload caso esteja editando
    const payload = {
      ...(this.veiculoEmEdicaoId ? { id: Number(this.veiculoEmEdicaoId) } : {}),
      ...this.veiculoForm,
      placa: this.veiculoForm.placa.trim().toUpperCase(),
      marca: this.veiculoForm.marca.trim(),
      modelo: this.veiculoForm.modelo.trim(),
      cliente: { id: Number(this.clienteSelecionadoId) }
    };

    if (this.veiculoEmEdicaoId) {
      // Atualização (PUT)
      this.http.put(`${this.API_URL}/veiculos/${this.veiculoEmEdicaoId}`, payload).subscribe({
        next: () => {
          alert('Veículo atualizado com sucesso!');
          this.resetarFormulario();
          this.carregarVeiculos();
        },
        error: (err) => {
          console.error('Erro ao atualizar veículo:', err);
          alert('Erro ao atualizar veículo: ' + mensagemErro(err));
        }
      });
    } else {
      // Cadastro Novo (POST)
      this.http.post(`${this.API_URL}/veiculos`, payload).subscribe({
        next: () => {
          alert('Veículo cadastrado com sucesso!');
          this.resetarFormulario();
          this.carregarVeiculos();
        },
        error: (err) => {
          console.error('Erro ao cadastrar veículo:', err);
          alert('Erro ao cadastrar veículo: ' + mensagemErro(err));
        }
      });
    }
  }

  prepararEdicao(veiculo: Veiculo): void {
    if (!veiculo.id) return;
    this.veiculoEmEdicaoId = veiculo.id;
    this.clienteSelecionadoId = veiculo.cliente?.id || null;
    this.veiculoForm = {
      placa: veiculo.placa,
      marca: veiculo.marca,
      modelo: veiculo.modelo,
      ano: veiculo.ano,
      cor: veiculo.cor,
      quilometragem: veiculo.quilometragem
    };
    this.cdr.detectChanges();
  }

  deletarVeiculo(id?: number): void {
    if (!id) return;
    if (confirm('Tem certeza que deseja excluir este veículo?')) {
      this.http.delete(`${this.API_URL}/veiculos/${id}`).subscribe({
        next: () => {
          alert('Veículo excluído com sucesso!');
          this.carregarVeiculos();
        },
        error: (err) => {
          console.error('Erro ao excluir veículo:', err);
          alert('Não foi possível excluir o veículo: ' + mensagemErro(err));
        }
      });
    }
  }

  resetarFormulario(): void {
    this.veiculoEmEdicaoId = null;
    this.clienteSelecionadoId = null;
    this.veiculoForm = {
      placa: '',
      marca: '',
      modelo: '',
      ano: null,
      cor: '',
      quilometragem: null
    };
    this.cdr.detectChanges();
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}