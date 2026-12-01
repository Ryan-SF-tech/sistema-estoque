import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro, escaparHtml } from '../../utils/erro';

interface Peca {
  id: number;
  nome: string;
  marca: string;
  quantidade: number;
  preco: number;
}

interface Cliente {
  id: number;
  nome: string;
}

interface ItemCarrinho {
  pecaId: number;
  nome: string;
  quantidade: number;
  precoUnitario: number;
}

interface ItemVendaBackend {
  pecaId: number;
  quantidade: number;
  precoUnitario: number;
}

interface VendaSalva {
  id?: number;
  dataVenda?: string;
  valorTotal?: number;
  formaPagamento?: string;
  parcelas?: number;
  cliente?: Cliente;
  itens?: {
    quantidade: number;
    precoUnitario: number;
    peca?: { nome: string };
  }[];
}

@Component({
  selector: 'app-vendas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendas.html',
  styleUrl: './vendas.css'
})
export class Vendas implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API_URL = environment.apiUrl;

  perfilLogado: string | null = '';

  bancoPecas: Peca[] = [];
  clientes: Cliente[] = [];
  carrinho: ItemCarrinho[] = [];

  // Formulário
  clienteSelecionadoId: number | null = null;
  pecaSelecionadaId: number | null = null;
  precoVenda: number | null = null;
  qtdVenda: number = 1;

  formaPagamento: string = 'DINHEIRO';
  parcelas: number = 1;

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.carregarDadosIniciais();
  }

  carregarDadosIniciais(): void {
    // Carregar clientes
    this.http.get<Cliente[]>(`${this.API_URL}/clientes`).subscribe({
      next: (dados) => {
        this.clientes = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar clientes:', err)
    });

    // Carregar peças
    this.http.get<Peca[]>(`${this.API_URL}/pecas`).subscribe({
      next: (dados) => {
        this.bancoPecas = dados;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar peças:', err)
    });
  }

  atualizarPrecoSugerido(): void {
    if (!this.pecaSelecionadaId) {
      this.precoVenda = null;
      this.cdr.detectChanges();
      return;
    }

    const pecaObj = this.bancoPecas.find((p) => p.id === Number(this.pecaSelecionadaId));
    if (pecaObj) {
      this.precoVenda = pecaObj.preco;
    }
    this.cdr.detectChanges();
  }

  adicionarAoCarrinho(): void {
    if (!this.pecaSelecionadaId || this.qtdVenda <= 0 || !this.precoVenda) {
      alert('Selecione um produto e uma quantidade válida.');
      return;
    }

    const pecaObj = this.bancoPecas.find((p) => p.id === Number(this.pecaSelecionadaId));
    if (!pecaObj) return;

    if (this.qtdVenda > pecaObj.quantidade) {
      alert(`Estoque indisponível! Você tentou adicionar ${this.qtdVenda} unidades, mas restam apenas ${pecaObj.quantidade} no sistema.`);
      return;
    }

    const itemExistente = this.carrinho.find((item) => item.pecaId === pecaObj.id);
    if (itemExistente) {
      if (itemExistente.quantidade + this.qtdVenda > pecaObj.quantidade) {
        alert('A soma dos itens no carrinho excede o limite disponível em estoque.');
        return;
      }
      itemExistente.quantidade += this.qtdVenda;
    } else {
      this.carrinho.push({
        pecaId: pecaObj.id,
        nome: pecaObj.nome,
        quantidade: this.qtdVenda,
        precoUnitario: this.precoVenda
      });
    }

    // Limpa campos
    this.pecaSelecionadaId = null;
    this.precoVenda = null;
    this.qtdVenda = 1;
    this.cdr.detectChanges();
  }

  removerDoCarrinho(index: number): void {
    this.carrinho.splice(index, 1);
    this.cdr.detectChanges();
  }

  get totalGeral(): number {
    return this.carrinho.reduce((acc, item) => acc + item.quantidade * item.precoUnitario, 0);
  }

  verificarFormaPagamento(): void {
    if (this.formaPagamento !== 'CARTAO_CREDITO') {
      this.parcelas = 1;
    }
    this.cdr.detectChanges();
  }

  finalizarVenda(): void {
    if (!this.clienteSelecionadoId) {
      alert('Por favor, selecione um cliente comprador para fechar a venda.');
      return;
    }

    if (this.carrinho.length === 0) {
      alert('O seu carrinho está vazio! Adicione ao menos uma peça.');
      return;
    }

    const payload = {
      clienteId: Number(this.clienteSelecionadoId),
      formaPagamento: this.formaPagamento,
      parcelas: this.formaPagamento === 'CARTAO_CREDITO' ? Number(this.parcelas) : 1,
      itens: this.carrinho.map(
        (item): ItemVendaBackend => ({
          pecaId: item.pecaId,
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario
        })
      )
    };

    this.http.post<VendaSalva>(`${this.API_URL}/vendas`, payload).subscribe({
      next: (vendaSalva) => {
        // 1. Limpa o carrinho e reseta o formulário PRIMEIRO
        this.carrinho = [];
        this.clienteSelecionadoId = null;
        this.formaPagamento = 'DINHEIRO';
        this.parcelas = 1;

        // 2. Atualiza os dados do estoque no banco
        this.carregarDadosIniciais();

        // 3. Força o Angular a renderizar o carrinho limpo na tela na mesma hora
        this.cdr.detectChanges();

        // 4. Executa o alert e a impressão no próximo ciclo do navegador para não bloquear o DOM
        setTimeout(() => {
          alert('Venda realizada com sucesso! O estoque foi atualizado automaticamente.');
          this.imprimirRecibo(vendaSalva);
        }, 0);
      },
      error: (err) => {
        console.error('Erro ao finalizar venda:', err);
        alert('Erro ao realizar a venda: ' + mensagemErro(err));
        // Recarrega o estoque: outro operador pode ter vendido a mesma peça
        this.carregarDadosIniciais();
      }
    });
  }

  imprimirRecibo(venda: VendaSalva): void {
    const janelaRecibo = window.open('', '_blank', 'width=400,height=600');
    if (!janelaRecibo) return;

    let itensHtml = '';
    let totalItens = 0;

    if (venda && venda.itens) {
      venda.itens.forEach((item) => {
        const preco = item.precoUnitario ? Number(item.precoUnitario) : 0;
        const subtotal = item.quantidade * preco;
        totalItens += subtotal;
        const nomePeca = escaparHtml(item.peca?.nome || 'Item da Venda');
        itensHtml += `
          <tr>
            <td>${nomePeca} x${item.quantidade}</td>
            <td style="text-align:right">${subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
          </tr>`;
      });
    }

    const clienteObj = this.clientes.find((c) => c.id === Number(this.clienteSelecionadoId));
    const nomeCliente = escaparHtml(venda.cliente?.nome || clienteObj?.nome || 'Consumidor Final');
    const totalVenda = venda.valorTotal != null ? Number(venda.valorTotal) : totalItens;

    let formPgtoTexto = venda.formaPagamento || this.formaPagamento;
    const parcelaTexto = venda.parcelas ? `${venda.parcelas}x` : `${this.parcelas}x`;

    if (formPgtoTexto === 'DINHEIRO') formPgtoTexto = 'Dinheiro';
    if (formPgtoTexto === 'CARTAO_CREDITO') formPgtoTexto = `Crédito (${parcelaTexto})`;
    if (formPgtoTexto === 'CARTAO_DEBITO') formPgtoTexto = 'Débito';
    if (formPgtoTexto === 'PIX') formPgtoTexto = 'PIX';

    janelaRecibo.document.write(`
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Recibo de Venda #${venda.id || '00'}</title>
        <style>
          body { font-family: 'Courier New', monospace; font-size: 12px; color: black; padding: 10px; width: 280px; }
          .text-center { text-align: center; }
          .linha { border-bottom: 1px dashed black; margin: 10px 0; }
          table { width: 100%; border-collapse: collapse; }
          .total { font-size: 14px; font-weight: bold; }
        </style>
      </head>
      <body>
        <h3 class="text-center">ARMAZÉM</h3>
        <p class="text-center">CUPOM NÃO FISCAL</p>
        <div class="linha"></div>
        <p><strong>Venda:</strong> #${venda.id || '00'}</p>
        <p><strong>Data:</strong> ${venda.dataVenda ? new Date(venda.dataVenda).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR')}</p>
        <p><strong>Cliente:</strong> ${nomeCliente}</p>
        <p><strong>Pagamento:</strong> ${formPgtoTexto}</p>
        <div class="linha"></div>
        <table>${itensHtml}</table>
        <div class="linha"></div>
        <table class="total">
          <tr>
            <td>TOTAL:</td>
            <td style="text-align:right">${totalVenda.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
          </tr>
        </table>
        <div class="linha"></div>
        <p class="text-center">Obrigado pela preferência!</p>
        <script>
          window.onload = function() { window.print(); window.close(); }
        </script>
      </body>
      </html>
    `);
    janelaRecibo.document.close();
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}