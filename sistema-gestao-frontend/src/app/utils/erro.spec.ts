import { HttpErrorResponse } from '@angular/common/http';
import { escaparHtml, mensagemErro } from './erro';

describe('mensagemErro', () => {
  it('usa o campo "mensagem" do backend', () => {
    const err = new HttpErrorResponse({ status: 400, error: { erro: 'x', mensagem: 'Estoque insuficiente' } });
    expect(mensagemErro(err)).toBe('Estoque insuficiente');
  });

  it('aceita resposta em texto puro', () => {
    const err = new HttpErrorResponse({ status: 400, error: 'Cliente não encontrado' });
    expect(mensagemErro(err)).toBe('Cliente não encontrado');
  });

  it('informa quando o servidor está fora do ar', () => {
    const err = new HttpErrorResponse({ status: 0 });
    expect(mensagemErro(err)).toContain('Não foi possível conectar');
  });

  it('usa a mensagem padrão quando não há detalhes', () => {
    const err = new HttpErrorResponse({ status: 500, error: null });
    expect(mensagemErro(err, 'padrão')).toBe('padrão');
  });
});

describe('escaparHtml', () => {
  it('escapa caracteres especiais', () => {
    expect(escaparHtml('<b>"A" & B</b>')).toBe('&lt;b&gt;&quot;A&quot; &amp; B&lt;/b&gt;');
  });
});
