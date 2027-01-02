import { expect, it } from 'vitest';
import { esquemaMito, montarMito } from '../src/lib/mitos';
import { registoMito } from '../src/lib/pesquisa';
import { redirecionamentos, temaValido } from '../src/lib/temas';

const fonte = (id: string, tipo = 'primaria') => ({ id, tipo, titulo: 'T', entidade: 'INE', url: 'https://exemplo.pt/' });
const mito = (muda = {}) => ({
  pergunta: 'É assim?', ideia: 'É assim.', tema: 'Ciência', verificadoEm: '2027-01-01', dadosAte: '2027-01-01',
  classificacao: 'incorreta', motivo: 'M', resposta: 'Não.', provas: [{ texto: 'P', fontes: ['a'] }, { texto: 'Q', fontes: ['a'] }],
  verdade: { texto: 'V' }, origem: { texto: 'O' }, modelo: { nome: 'Modelo', id: 'modelo-1' }, versaoMetodo: '1.3', limites: ['L'], fontes: [fonte('a')], ...muda,
});
const valido = (muda = {}) => esquemaMito.safeParse(mito(muda)).success;
const v = (id: string) => ({ id, href: `/saude/${id}/`, data: { pessoas: [], afirmacoes: [{ texto: `${id}1` }, { texto: `${id}2` }] } }) as any;

it('aceita um mito completo e exige uma pergunta no título', () => {
  expect(valido()).toBe(true);
  expect(valido({ pergunta: 'Não é assim' })).toBe(false);
});
it('não aceita índice nem autor', () => {
  expect(valido({ indice: 5 })).toBe(false);
  expect(valido({ autor: 'Ana' })).toBe(false);
});
it('exige uma fonte primária e que todas as fontes existam e sejam usadas', () => {
  expect(valido({ fontes: [fonte('a', 'secundaria')] })).toBe(false);
  expect(valido({ fontes: [fonte('a'), fonte('b')] })).toBe(false);
  expect(valido({ fontes: [fonte('a'), fonte('b')], origem: { texto: 'O', fontes: ['b'] } })).toBe(true);
  expect(valido({ verdade: { texto: 'V', fontes: ['z'] } })).toBe(false);
});
it('exige uma fonte primária no gráfico', () => {
  const grafico = { id: 'g', titulo: 'T', leitura: 'L', tipo: 'numero', unidade: 'U', inicio: 2015, series: [{ id: 's', nome: 'S', valores: [1, 2, 3, 4, 5] }], nota: 'N' };
  const fontes = [fonte('a'), fonte('b', 'secundaria')];
  expect(valido({ fontes, grafico: { ...grafico, fontes: ['a', 'b'] } })).toBe(true);
  expect(valido({ fontes, grafico: { ...grafico, fontes: ['b'] } })).toBe(false);
  expect(valido({ grafico: { ...grafico, fontes: ['z'] } })).toBe(false);
});
it('ordena as afirmações pela data do artigo e recusa as que não existem', () => {
  const dados = (afirmacoes: string[]) => esquemaMito.parse(mito({ afirmacoes }));
  const m = montarMito('m', dados(['b#1', 'a#2', 'a#1']), [v('a'), v('b')]);
  expect(m.afirmacoes.map((a) => a.href)).toEqual(['/saude/a/#afirmacao-1', '/saude/a/#afirmacao-2', '/saude/b/#afirmacao-1']);
  expect(() => montarMito('m', dados(['a#3']), [v('a')])).toThrow('«a#3» não existe');
});
it('cria um só registo de pesquisa, sem jornal nem índice', () => {
  const r = registoMito({ href: '/mitos/m/', data: esquemaMito.parse(mito()) });
  expect(r).toEqual({ url: '/mitos/m/', titulo: 'É assim?', conteudo: 'É assim? É assim. Não. Ciência', filtros: { tipo: 'mito', tema: 'Ciência', data: '2027-01-01', classificacao: 'Incorreta' } });
});
it('reserva o endereço dos mitos', () => {
  expect(temaValido('Mitos')).toBe(false);
  expect(redirecionamentos(['mitos/', 'mitos/m/'])).toBe('/pagina/* /noticias/pagina/:splat 302\n');
});
