import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router} from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro } from '../../utils/erro';

interface Usuario {
  id?: number;
  username: string;
  senha?: string;
  perfil: string;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API_USUARIOS = `${environment.apiUrl}/usuarios`;

  usuarios: Usuario[] = [];
  perfilLogado: string | null = '';

  usuarioForm: Usuario = {
    username: '',
    senha: '',
    perfil: 'USER'
  };

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');

    // Restrição exclusiva para perfil ADMIN
    if (this.perfilLogado !== 'ADMIN') {
      this.router.navigate(['/pecas']);
      return;
    }

    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.http.get<Usuario[]>(this.API_USUARIOS).subscribe({
      next: (dados) => {
        this.usuarios = dados;
        this.cdr.detectChanges();
      },
      error: (erro) => console.error('Erro ao carregar usuários:', erro)
    });
  }

  salvarUsuario(): void {
    if (!this.usuarioForm.username.trim() || !this.usuarioForm.senha) {
      alert('Preencha todos os campos!');
      return;
    }

    if (this.usuarioForm.senha.length < 6) {
      alert('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    this.http.post(this.API_USUARIOS, this.usuarioForm).subscribe({
      next: () => {
        alert('Usuário cadastrado com sucesso!');
        this.limparFormulario();
        this.carregarUsuarios();
      },
      error: (erro) => {
        console.error('Erro ao salvar usuário:', erro);
        alert('Erro ao salvar usuário: ' + mensagemErro(erro));
      }
    });
  }

  deletarUsuario(id?: number): void {
    if (!id) return;
    if (confirm('Tem certeza que deseja excluir este operador?')) {
      this.http.delete(`${this.API_USUARIOS}/${id}`).subscribe({
        next: () => this.carregarUsuarios(),
        error: (erro) => alert('Não foi possível excluir o operador: ' + mensagemErro(erro))
      });
    }
  }

  limparFormulario(): void {
    this.usuarioForm = {
      username: '',
      senha: '',
      perfil: 'USER'
    };
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}