import { HttpErrorResponse } from '@angular/common/http';

/**
 * Extrai uma mensagem legível de um erro HTTP vindo do backend.
 * O backend responde no formato { erro, mensagem, ... } (GlobalExceptionHandler),
 * mas também trata respostas em texto puro e falhas de conexão.
 */
export function mensagemErro(err: unknown, padrao = 'Falha na comunicação com o servidor.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Não foi possível conectar ao servidor. Verifique se o backend está ligado.';
    }
    if (err.status === 403) {
      return 'Você não tem permissão para realizar esta operação.';
    }

    const corpo = err.error;
    if (typeof corpo === 'string' && corpo.trim()) {
      return corpo;
    }
    if (corpo && typeof corpo === 'object') {
      const msg = corpo.mensagem || corpo.message || corpo.errors?.[0]?.defaultMessage;
      if (msg) return String(msg);
    }
  }
  return padrao;
}

/** Escapa texto antes de inseri-lo em HTML gerado manualmente (impressões / recibos). */
export function escaparHtml(valor: unknown): string {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
