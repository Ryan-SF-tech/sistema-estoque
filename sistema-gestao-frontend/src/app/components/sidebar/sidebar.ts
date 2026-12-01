import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class SidebarComponent implements OnInit {
  private router = inject(Router);

  perfilLogado: string = '';

  ngOnInit(): void {
    // Lê o perfil exato salvo no momento do login
    this.perfilLogado = localStorage.getItem('perfil') || '';
  }

  sair(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('logado');
    localStorage.removeItem('perfil');

    this.router.navigate(['/login']);
  }
}