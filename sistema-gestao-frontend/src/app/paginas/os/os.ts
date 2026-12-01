import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { mensagemErro, escaparHtml } from '../../utils/erro';

interface Cliente {
  id: number;
  nome: string;
  telefone?: string;
}

interface Veiculo {
  id: number;
  marca: string;
  modelo: string;
  placa: string;
  ano?: number;
  cor?: string;
}

interface Mecanico {
  id: number;
  nome: string;
  especialidade?: string;
  telefone?: string;
}

interface Peca {
  id: number;
  nome: string;
  marca?: string;
  preco: number;
}

interface ItemPecaOS {
  pecaId: number;
  quantidade: number;
  nome?: string;
}

interface ItemPecaSalvo {
  quantidade: number;
  precoUnitario: number;
  peca?: Peca;
}

interface OrdemServico {
  id: number;
  dataAbertura?: string;
  status: string;
  valorMaoDeObra?: number;
  valorTotal: number;
  defeitoRelatado: string;
  laudoTecnico?: string;
  cliente?: Cliente;
  veiculo: Veiculo;
  mecanico?: Mecanico;
  itensPecas?: ItemPecaSalvo[];
}

@Component({
  selector: 'app-os',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './os.html',
  styleUrl: './os.css'
})
export class Os implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private readonly API_URL = environment.apiUrl;

  clientes: Cliente[] = [];
  veiculos: Veiculo[] = [];
  mecanicos: Mecanico[] = [];
  pecas: Peca[] = [];
  ordensServico: OrdemServico[] = [];

  pecasSelecionadas: ItemPecaOS[] = [];
  perfilLogado: string | null = '';

  // Form OS
  clienteId: number | null = null;
  veiculoId: number | null = null;
  mecanicoId: number | null = null;
  valorMaoDeObra: number | null = null;
  defeitoRelatado: string = '';
  laudoTecnico: string = '';

  // Form Peça Cart
  pecaSelecionadaId: number | null = null;
  qtdPeca: number = 1;

  ngOnInit(): void {
    if (localStorage.getItem('logado') !== 'true') {
      this.router.navigate(['/login']);
      return;
    }

    this.perfilLogado = localStorage.getItem('perfil');
    this.carregarClientes();
    this.carregarMecanicos();
    this.carregarPecas();
    this.carregarOS();
  }

  carregarClientes(): void {
    this.http.get<Cliente[]>(`${this.API_URL}/clientes`).subscribe({
      next: (dados) => {
        this.clientes = [...dados];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar clientes:', err)
    });
  }

  carregarVeiculosDoCliente(): void {
    this.veiculoId = null;

    if (!this.clienteId) {
      this.veiculos = [];
      this.cdr.detectChanges();
      return;
    }

    this.http.get<Veiculo[]>(`${this.API_URL}/veiculos/cliente/${this.clienteId}`).subscribe({
      next: (dados) => {
        this.veiculos = [...dados];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar veículos:', err)
    });
  }

  carregarMecanicos(): void {
    this.http.get<Mecanico[]>(`${this.API_URL}/mecanicos`).subscribe({
      next: (dados) => {
        this.mecanicos = [...dados];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar mecânicos:', err)
    });
  }

  carregarPecas(): void {
    this.http.get<Peca[]>(`${this.API_URL}/pecas`).subscribe({
      next: (dados) => {
        this.pecas = [...dados];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar peças:', err)
    });
  }

  carregarOS(): void {
    this.http.get<OrdemServico[]>(`${this.API_URL}/ordens-servico`).subscribe({
      next: (dados) => {
        this.ordensServico = [...dados];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar OS:', err)
    });
  }

  adicionarPecaCart(): void {
    if (!this.pecaSelecionadaId || this.qtdPeca <= 0) return;

    const pecaObj = this.pecas.find((p) => p.id === Number(this.pecaSelecionadaId));

    this.pecasSelecionadas.push({
      pecaId: Number(this.pecaSelecionadaId),
      quantidade: Number(this.qtdPeca),
      nome: pecaObj ? pecaObj.nome : ''
    });

    this.pecaSelecionadaId = null;
    this.qtdPeca = 1;
    this.cdr.detectChanges();
  }

  removerPecaCart(index: number): void {
    this.pecasSelecionadas.splice(index, 1);
    this.cdr.detectChanges();
  }

  salvarOS(): void {
    const maoDeObra =
      this.valorMaoDeObra === null || (this.valorMaoDeObra as any) === ''
        ? NaN
        : Number(this.valorMaoDeObra);

    if (
      !this.clienteId ||
      !this.veiculoId ||
      !this.mecanicoId ||
      isNaN(maoDeObra) ||
      maoDeObra < 0 ||
      !this.defeitoRelatado?.trim() ||
      !this.laudoTecnico?.trim()
    ) {
      alert('Preencha todos os campos obrigatórios: Cliente, Veículo, Mecânico, Valor da Mão de Obra, Defeito Relatado e Laudo Técnico.');
      return;
    }

    const payload = {
      clienteId: Number(this.clienteId),
      veiculoId: Number(this.veiculoId),
      mecanicoId: Number(this.mecanicoId),
      valorMaoDeObra: maoDeObra,
      defeitoRelatado: this.defeitoRelatado.trim(),
      laudoTecnico: this.laudoTecnico.trim(),
      itensPecas: this.pecasSelecionadas.map((p) => ({
        pecaId: Number(p.pecaId),
        quantidade: Number(p.quantidade)
      }))
    };

    this.http.post(`${this.API_URL}/ordens-servico`, payload).subscribe({
      next: () => {
        this.limparFormulario();
        this.carregarOS();
        setTimeout(() => {
          alert('Ordem de Serviço criada com sucesso!');
        }, 50);
      },
      error: (err) => {
        console.error('Erro detalhado ao criar OS:', err.error);
        alert('Erro ao criar OS: ' + mensagemErro(err));
      }
    });
  }

  concluirOS(id: number): void {
    if (!confirm('Deseja finalizar esta OS e dar baixa no estoque?')) return;

    this.http.put(`${this.API_URL}/ordens-servico/${id}/status?novoStatus=CONCLUIDO`, {}).subscribe({
      next: () => {
        this.carregarOS();
        setTimeout(() => {
          alert('OS Concluída e estoque atualizado!');
        }, 50);
      },
      error: (err) => alert('Erro ao concluir OS: ' + mensagemErro(err, 'Verifique se há estoque suficiente.'))
    });
  }

  alterarStatus(id: number, novoStatus: 'EM_ANDAMENTO' | 'CANCELADO'): void {
    const textos = {
      EM_ANDAMENTO: { pergunta: 'Aprovar o orçamento e iniciar o serviço desta OS?', ok: 'OS em andamento!' },
      CANCELADO: { pergunta: 'Deseja cancelar esta OS? Esta ação não pode ser desfeita.', ok: 'OS cancelada.' }
    };
    if (!confirm(textos[novoStatus].pergunta)) return;

    this.http.put(`${this.API_URL}/ordens-servico/${id}/status?novoStatus=${novoStatus}`, {}).subscribe({
      next: () => {
        this.carregarOS();
        setTimeout(() => alert(textos[novoStatus].ok), 50);
      },
      error: (err) => alert('Erro ao alterar status da OS: ' + mensagemErro(err))
    });
  }

  rotuloStatus(status: string): string {
    const rotulos: Record<string, string> = {
      ORCAMENTO: 'Orçamento',
      EM_ANDAMENTO: 'Em andamento',
      CONCLUIDO: 'Concluída',
      CANCELADO: 'Cancelada'
    };
    return rotulos[status] || status;
  }

  deletarOS(id: number): void {
    if (!confirm(`Tem certeza que deseja apagar a OS #${id}?`)) return;

    this.http.delete(`${this.API_URL}/ordens-servico/${id}`).subscribe({
      next: () => {
        this.carregarOS();
        setTimeout(() => {
          alert('Ordem de Serviço excluída!');
        }, 50);
      },
      error: (err) => alert('Erro ao excluir OS: ' + mensagemErro(err))
    });
  }

  imprimirOS(os: OrdemServico): void {
    const formatarMoeda = (valor?: number) =>
      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor ?? 0);

    const dataFormatada = os.dataAbertura
      ? new Date(os.dataAbertura).toLocaleString('pt-BR')
      : new Date().toLocaleString('pt-BR');

    const linhasPecas =
      os.itensPecas && os.itensPecas.length > 0
        ? os.itensPecas
            .map(
              (item) => `
              <tr>
                <td>${escaparHtml(item.peca?.nome || 'Peça')}</td>
                <td style="text-align: center;">${item.quantidade}</td>
                <td style="text-align: right;">${formatarMoeda(item.precoUnitario)}</td>
                <td style="text-align: right;">${formatarMoeda(item.quantidade * item.precoUnitario)}</td>
              </tr>`
            )
            .join('')
        : `<tr><td colspan="4" style="text-align: center; color: #666;">Nenhuma peça utilizada nesta OS.</td></tr>`;

    const htmlImpressao = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8" />
        <title>Ordem de Serviço #${os.id}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; margin: 24px; }
          .topo { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #222; padding-bottom: 10px; margin-bottom: 20px; }
          .topo h1 { margin: 0; font-size: 22px; }
          .status { padding: 4px 10px; border: 1px solid #222; font-weight: bold; font-size: 13px; }
          .bloco { border: 1px solid #ccc; border-radius: 4px; padding: 12px; margin-bottom: 14px; }
          .bloco h2 { margin: 0 0 8px 0; font-size: 14px; text-transform: uppercase; color: #444; border-bottom: 1px solid #eee; padding-bottom: 4px; }
          .linha { margin: 4px 0; font-size: 14px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
          th { background-color: #f4f4f4; }
          .totais { text-align: right; margin-top: 16px; font-size: 15px; }
          .totais .total-geral { font-size: 18px; font-weight: bold; margin-top: 6px; }
          .assinaturas { display: flex; justify-content: space-between; margin-top: 60px; }
          .assinatura-box { width: 45%; border-top: 1px solid #333; text-align: center; padding-top: 6px; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="topo">
          <div>
            <h1>ORDEM DE SERVIÇO #${os.id}</h1>
            <small>Emissão: ${dataFormatada}</small>
          </div>
          <div class="status">${escaparHtml(this.rotuloStatus(os.status))}</div>
        </div>

        <div class="bloco">
          <h2>Cliente e Veículo</h2>
          <p class="linha"><strong>Cliente:</strong> ${escaparHtml(os.cliente?.nome || 'Não informado')} ${os.cliente?.telefone ? ' | Tel: ' + escaparHtml(os.cliente.telefone) : ''}</p>
          <p class="linha"><strong>Veículo:</strong> ${escaparHtml(os.veiculo?.marca)} ${escaparHtml(os.veiculo?.modelo)} — <strong>Placa:</strong> ${escaparHtml(os.veiculo?.placa)}</p>
          <p class="linha"><strong>Mecânico Responsável:</strong> ${escaparHtml(os.mecanico?.nome || 'Não informado')} ${os.mecanico?.especialidade ? '(' + escaparHtml(os.mecanico.especialidade) + ')' : ''}</p>
        </div>

        <div class="bloco">
          <h2>Diagnóstico e Serviço</h2>
          <p class="linha"><strong>Defeito Relatado:</strong> ${escaparHtml(os.defeitoRelatado)}</p>
          <p class="linha"><strong>Laudo Técnico:</strong> ${escaparHtml(os.laudoTecnico || 'Não informado')}</p>
        </div>

        <div class="bloco">
          <h2>Peças Utilizadas</h2>
          <table>
            <thead>
              <tr>
                <th>Peça</th>
                <th style="text-align: center;">Qtd</th>
                <th style="text-align: right;">Valor Unit.</th>
                <th style="text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${linhasPecas}
            </tbody>
          </table>
        </div>

        <div class="totais">
          <div>Mão de Obra: <strong>${formatarMoeda(os.valorMaoDeObra)}</strong></div>
          <div class="total-geral">Total da OS: ${formatarMoeda(os.valorTotal)}</div>
        </div>

        <div class="assinaturas">
          <div class="assinatura-box">Assinatura da Oficina / Responsável</div>
          <div class="assinatura-box">Assinatura do Cliente</div>
        </div>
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

  limparFormulario(): void {
    this.clienteId = null;
    this.veiculoId = null;
    this.mecanicoId = null;
    this.valorMaoDeObra = null;
    this.defeitoRelatado = '';
    this.laudoTecnico = '';
    this.pecasSelecionadas = [];
    this.veiculos = [];
    this.cdr.detectChanges();
  }

  sair(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}