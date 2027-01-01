import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parse } from 'yaml';
import { CATEGORIAS_CAPA, escolherManchete, montarCapa } from '../src/lib/capa';

// A lista chega ordenada como no site: do artigo mais recente para o mais antigo.
const v = (id: string, tema: string, extra: Record<string, unknown> = {}, indice: number | null = 7) =>
  ({ id, href: `/${tema}/${id}/`, hrefTema: `/${tema}/`, resultado: { indice }, data: { tema, manchete: false, verificadoEm: new Date('2026-12-30'), afirmacoes: [], ...extra } }) as any;
const ids = (lista: { id: string }[]) => lista.map((x) => x.id);

it('a manchete é a verificação marcada há menos tempo', () => {
  const lista = [v('a', 'Saúde'), v('b', 'Saúde', { manchete: true, verificadoEm: new Date('2026-12-20') }), v('c', 'Saúde', { manchete: true, verificadoEm: new Date('2026-12-28') })];
  expect(escolherManchete(lista)?.id).toBe('c');
});
it('com a mesma data de verificação, vale o artigo mais recente', () => {
  expect(escolherManchete([v('a', 'Saúde'), v('b', 'Saúde', { manchete: true }), v('c', 'Saúde', { manchete: true })])?.id).toBe('b');
});
it('sem nenhuma marcada, a manchete é a primeira com índice', () => {
  expect(escolherManchete([v('a', 'Saúde', {}, null), v('b', 'Saúde')])?.id).toBe('b');
  expect(escolherManchete([])).toBeUndefined();
});
it('reparte as verificações sem repetir nenhuma', () => {
  const lista = [...'abcdefghijkl'].map((id, i) => v(id, i % 2 ? 'Economia' : 'Saúde', { manchete: id === 'f' }));
  const { destaque, ultimas, seccoes } = montarCapa(lista);
  expect(destaque.id).toBe('f');
  expect(ids(ultimas)).toEqual(['a', 'b', 'c', 'd']);
  expect(seccoes.map((s) => [s.nome, s.total, ids(s.itens)])).toEqual([
    ['Economia', 6, ['h', 'j', 'l']],
    ['Saúde', 6, ['e', 'g', 'i']],
  ]);
});
it('uma categoria sem verificações por mostrar não aparece', () => {
  const lista = [...'abcdef'].map((id) => v(id, id === 'f' ? 'Economia' : 'Saúde'));
  expect(montarCapa(lista).seccoes.map((s) => s.nome)).toEqual(['Economia']);
});
it('mostra três afirmações da manchete, com os erros primeiro', () => {
  const afirmacoes = ['confirmada', 'nao-verificavel', 'enganadora', 'incorreta', 'desatualizada'].map((classificacao) => ({ classificacao }));
  const { pontos } = montarCapa([v('a', 'Saúde', { afirmacoes })]);
  expect(pontos.map((p) => [p.classificacao, p.href])).toEqual([
    ['incorreta', '/Saúde/a/#afirmacao-4'],
    ['enganadora', '/Saúde/a/#afirmacao-3'],
    ['desatualizada', '/Saúde/a/#afirmacao-5'],
  ]);
});
it('as categorias da homepage existem nas verificações e são em número par', () => {
  const pasta = 'src/content/verificacoes/';
  const temas = new Set(readdirSync(pasta).filter((n) => n.endsWith('.yaml')).map((f) => parse(readFileSync(pasta + f, 'utf8')).tema));
  for (const c of CATEGORIAS_CAPA) expect(temas, `«${c}» não é tema de nenhuma verificação`).toContain(c);
  expect(CATEGORIAS_CAPA.length % 2).toBe(0);
});
