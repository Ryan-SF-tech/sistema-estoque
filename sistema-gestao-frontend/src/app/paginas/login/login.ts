import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  usuarioDigitado = '';
  senhaDigitada = '';

  ngOnInit(): void {
    // Limpa qualquer token residual ao abrir o sistema na tela de login
    localStorage.removeItem('token');
    localStorage.removeItem('logado');
    localStorage.removeItem('perfil');
  }

  autenticar(): void {
    if (!this.usuarioDigitado || !this.senhaDigitada) {
      alert('Preencha todos os campos!');
      return;
    }

    const payload = {
      username: this.usuarioDigitado,
      senha: this.senhaDigitada
    };

    this.http.post<any>(`${environment.apiUrl}/usuarios/login`, payload).subscribe({
      next: (resposta) => {
        localStorage.setItem('token', resposta.token);
        localStorage.setItem('logado', 'true');
        localStorage.setItem('perfil', resposta.usuario?.perfil || '');

        this.router.navigate(['/pecas']);
      },
      error: (erro) => {
        console.error('Erro ao conectar com o servidor:', erro);
        if (erro.status === 401 || erro.status === 400) {
          alert('Usuário ou senha incorretos!');
        } else {
          alert('O servidor está desligado ou houve um erro de conexão.');
        }
      }
    });
  }
}