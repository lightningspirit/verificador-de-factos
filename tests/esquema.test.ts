import { expect, it } from 'vitest';
import { esquemaVerificacao } from '../src/lib/esquema';

const base = () => ({
  titulo: 'T', tema: 'X', verificadoEm: '2026-12-30', resumo: 'R',
  artigo: { titulo: 'A', autor: 'B', orgao: 'C', publicadoEm: '2026-12-29', url: 'https://exemplo.pt/a' },
  modelo: { nome: 'Claude Opus 5.6', id: 'claude-opus-5-6' },
  versaoMetodo: '1.0', acesso: { tipo: 'integral', nota: 'N' }, dadosAte: '2026-12-30', limites: ['L'],
  afirmacoes: [{ texto: 'F', classificacao: 'confirmada', explicacao: 'E', fontes: ['ine'] }],
  fontes: [{ id: 'ine', titulo: 'S', entidade: 'INE', url: 'https://www.ine.pt/', tipo: 'primaria' }],
}) as any;
const mensagens = (v: unknown) => esquemaVerificacao.safeParse(v).error?.issues.map((i) => i.message).join('|') ?? '';

it('aceita uma verificação completa', () => expect(mensagens(base())).toBe(''));
it('recusa sem modelo, sem versão no identificador ou sem fontes', () => {
  const a = base(); delete a.modelo; expect(mensagens(a)).not.toBe('');
  const b = base(); b.modelo.id = 'claude'; expect(mensagens(b)).toContain('identificador exato');
  const c = base(); c.fontes = []; expect(mensagens(c)).not.toBe('');
});
it('recusa afirmação classificada sem fonte, mas aceita não verificável', () => {
  const a = base(); a.afirmacoes.push({ texto: 'G', classificacao: 'incorreta', explicacao: 'E' });
  expect(mensagens(a)).toContain('pelo menos uma fonte');
  a.afirmacoes[1].classificacao = 'nao-verificavel'; expect(mensagens(a)).toBe('');
});
it('recusa fontes inexistentes, repetidas ou sem uso', () => {
  const a = base(); a.afirmacoes[0].fontes.push('x'); expect(mensagens(a)).toContain('não existe');
  const b = base(); b.fontes.push({ ...b.fontes[0] }); expect(mensagens(b)).toContain('mesmo id');
  const c = base(); c.fontes.push({ ...c.fontes[0], id: 'outra' }); expect(mensagens(c)).toContain('não é usada');
});
it('recusa links que não são http e campos desconhecidos', () => {
  const a = base(); a.artigo.url = 'javascript:alert(1)'; expect(mensagens(a)).not.toBe('');
  const b = base(); b.orientacao = 'x'; expect(mensagens(b)).not.toBe('');
});
it('recusa um tema sem endereço ou com o endereço de uma página do site', () => {
  for (const tema of ['Método', 'Guardados', 'Verificações', '!?']) {
    const a = base(); a.tema = tema; expect(mensagens(a)).toContain('Escolha outro tema');
  }
});
