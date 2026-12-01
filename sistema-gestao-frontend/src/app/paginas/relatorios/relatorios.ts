import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

interface Fornecedor {
  id?: number;
  nome: string;
}

interface PecaCritica {
  id: number;
  nome: string;
  marca: string;
  quantidade: number;
  fornecedor?: Fornecedor;
}

interface ItemVenda {
  quantidade: number;
  precoUnitario: number;
  peca?: {
    nome: string;
  };
}

interface Venda {
  id: number;
  dataVenda?: string;
  itens: ItemVenda[];
}

interface ItemRanking {
  nome: string;
  quantidade: number;
}

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.css'
})
export class Relatorios implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API_URL = environment.apiUrl;

  todasVendasGlobais: Venda[] = [];
  pecasCriticas: PecaCritica[] = [];
  rankingMaisVendidos: ItemRanking[] = [];

  perfilLogado: string | null = '';

  dataInicio: string = '';
  dataFim: string = '';

  // Indicadores Gerenciais
  faturamentoTotal: number = 0;
  totalVendas: number = 0;
  totalItensVendidos: number = 0;
  ticketMedio: number = 0;

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.definirDatasIniciais();
    this.inicializarPagina();
  }

  definirDatasIniciais(): void {
    const hoje = new Date();
    const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    const formatarLocal = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    this.dataInicio = formatarLocal(primeiroDia);
    this.dataFim = formatarLocal(hoje);
  }

  inicializarPagina(): void {
    // Carregar vendas
    this.http.get<Venda[]>(`${this.API_URL}/vendas`).subscribe({
      next: (vendas) => {
        this.todasVendasGlobais = vendas;
        this.processarDadosGerenciais();
      },
      error: (err) => console.error('Erro ao carregar vendas:', err)
    });

    // Carregar relatório de estoque baixo
    this.http.get<PecaCritica[]>(`${this.API_URL}/pecas/relatorios/estoque-baixo`).subscribe({
      next: (pecas) => {
        this.pecasCriticas = pecas;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar estoque baixo:', err)
    });
  }

  processarDadosGerenciais(): void {
    const vendasFiltradas = this.todasVendasGlobais.filter((venda) => {
      if (!venda.dataVenda) return true;
      const dataVendaFormatada = venda.dataVenda.split('T')[0];
      return dataVendaFormatada >= this.dataInicio && dataVendaFormatada <= this.dataFim;
    });

    this.totalVendas = vendasFiltradas.length;
    this.faturamentoTotal = 0;
    this.totalItensVendidos = 0;
    const mapaRanking: { [key: string]: number } = {};

    vendasFiltradas.forEach((venda) => {
      if (venda.itens) {
        venda.itens.forEach((item) => {
          const subtotal = item.quantidade * Number(item.precoUnitario);
          this.faturamentoTotal += subtotal;
          this.totalItensVendidos += item.quantidade;

          const nomePeca = item.peca?.nome || 'Peça Removida';
          mapaRanking[nomePeca] = (mapaRanking[nomePeca] || 0) + item.quantidade;
        });
      }
    });

    this.ticketMedio = this.totalVendas > 0 ? this.faturamentoTotal / this.totalVendas : 0;

    // Converte e ordena o ranking
    this.rankingMaisVendidos = Object.entries(mapaRanking)
      .map(([nome, quantidade]) => ({ nome, quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade);

    // Força a renderização do faturamento, cards e gráfico/ranking
    this.cdr.detectChanges();
  }

  imprimir(): void {
    const formatarData = (dataStr?: string) => {
      if (!dataStr) return '';
      const partes = dataStr.split('-');
      return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : dataStr;
    };

    const inicio = formatarData(this.dataInicio);
    const fim = formatarData(this.dataFim);
    const periodoTexto =
      inicio && fim ? `Período: ${inicio} a ${fim}` : 'Período: Geral';

    const gridCardsHtml = document.querySelector('.grid-cards')?.outerHTML || '';
    const secoesHtml = Array.from(document.querySelectorAll('.card-formulario'))
      .map((el) => el.outerHTML)
      .join('');

    const htmlImpressao = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <title>Relatórios Gerenciais</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; margin: 24px; }
          .topo { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #222; padding-bottom: 10px; margin-bottom: 20px; }
          .topo h1 { margin: 0; font-size: 20px; text-transform: uppercase; }
          .topo p { margin: 4px 0 0 0; font-size: 13px; color: #444; }
          .meta { text-align: right; font-size: 12px; color: #444; }
          .grid-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
          .card-indicador { border: 1px solid #ccc; border-radius: 6px; padding: 12px; text-align: center; }
          .card-indicador p { margin: 0 0 6px 0; font-size: 11px; text-transform: uppercase; color: #555; font-weight: bold; }
          .card-indicador h2 { margin: 0; font-size: 19px; color: #111; }
          .card-formulario { border: 1px solid #ccc; border-radius: 6px; padding: 14px; margin-bottom: 18px; break-inside: avoid; }
          .section-title { margin: 0 0 12px 0; font-size: 15px; text-transform: uppercase; color: #222; }
          .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
          .data-table th, .data-table td { border-bottom: 1px solid #ddd; padding: 8px; text-align: left; }
          .data-table th { border-bottom: 2px solid #222; background-color: #f5f5f5; font-weight: bold; }
          .alerta-critico { color: #c62828; font-weight: bold; }
          .empty-msg { text-align: center; color: #666; font-style: italic; }
        </style>
      </head>
      <body>
        <div class="topo">
          <div>
            <h1>Relatórios Gerenciais</h1>
            <p>${periodoTexto}</p>
          </div>
          <div class="meta">Emitido em: ${new Date().toLocaleString('pt-BR')}</div>
        </div>

        ${gridCardsHtml}
        ${secoesHtml}
      </body>
      </html>
    `;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(htmlImpressao);
      doc.close();

      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();

      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}