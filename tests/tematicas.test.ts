import { expect, it } from 'vitest';
import { redirecionamentos, temaValido } from '../src/lib/temas';
import { esquemaTematica, montarTematica } from '../src/lib/tematicas';

// A lista chega ordenada como no site: do artigo mais recente para o mais antigo.
const v = (id: string, orgao: string, dia = '2026-12-30') =>
  ({ id, href: `/saude/${id}/`, data: { artigo: { orgao }, verificadoEm: new Date(dia), pessoas: [{ nome: 'Ana' }], afirmacoes: [{ texto: `${id}1`, autor: 'Ana' }, { texto: `${id}2` }] } }) as any;
const lista = [v('a', 'RTP'), v('b', 'ECO', '2027-01-01'), v('c', 'RTP'), v('d', 'RTP')];
const tema = (...refs: string[][]) => ({
  titulo: 'T', apresentacao: 'A', porSaber: [], perguntas: refs.map((afirmacoes) => ({ pergunta: 'P?', resposta: 'R', afirmacoes })),
});

it('ordena as afirmações pela data do artigo, e não pela ordem do ficheiro', () => {
  const t = montarTematica('t', tema(['d#1', 'a#2', 'a#1'], ['c#1', 'b#1']), lista);
  expect(t.perguntas[0].afirmacoes.map((a) => a.texto)).toEqual(['a1', 'a2', 'd1']);
  expect(t.perguntas[0].afirmacoes[1].href).toBe('/saude/a/#afirmacao-2');
  expect(t.perguntas[0].afirmacoes.map((a) => a.pessoa?.nome)).toEqual(['Ana', undefined, 'Ana']);
});
it('conta cada verificação e cada afirmação uma só vez', () => {
  const t = montarTematica('t', tema(['a#1', 'b#1'], ['a#1', 'c#1', 'd#1']), lista);
  expect([t.total, t.verificacoes.length, t.orgaos]).toEqual([4, 4, 2]);
  expect(t.atualizada).toEqual(new Date('2027-01-01'));
});
it('recusa uma afirmação que não existe', () => {
  expect(() => montarTematica('t', tema(['a#1', 'b#3']), lista)).toThrow('«b#3» não existe');
  expect(() => montarTematica('t', tema(['a#1', 'z#1']), lista)).toThrow('«z#1» não existe');
});
it('exige quatro verificações, de dois jornais', () => {
  expect(() => montarTematica('t', tema(['a#1', 'b#1', 'c#1']), lista)).toThrow('precisa de 4');
  expect(() => montarTematica('t', tema(['a#1', 'c#1', 'd#1', 'e#1']), [...lista, v('e', 'RTP')])).toThrow('de 2 jornais');
});
it('recusa afirmações repetidas na mesma pergunta', () => {
  expect(esquemaTematica.safeParse(tema(['a#1', 'b#1'], ['a#1', 'a#1'])).success).toBe(false);
  expect(esquemaTematica.safeParse(tema(['a#1', 'b#1'], ['a#1', 'a#2'])).success).toBe(true);
});
it('reserva o endereço das temáticas', () => {
  expect(temaValido('Temáticas')).toBe(false);
  expect(redirecionamentos(['tematicas/', 'tematicas/cuba/'])).toBe('/pagina/* /noticias/pagina/:splat 302\n');
});
