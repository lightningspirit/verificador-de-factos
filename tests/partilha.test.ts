import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SITE } from '../src/config';
import { alteradoEm, dadosMito, dadosVerificacao, imagemDe, jsonLd } from '../src/lib/dados';
import { CORES, tamanhoTitulo } from '../src/lib/partilha';
import { seguintes } from '../src/lib/paginas';
import { sitemap } from '../src/lib/sitemap';

const dia = (d: string) => new Date(d);
const artigo = { titulo: 'Título', orgao: 'Jornal', publicadoEm: dia('2026-12-01'), url: 'https://jornal.pt/a' };
const verificacao = {
  href: '/habitacao/x/',
  hrefTema: '/habitacao/',
  data: { titulo: 'T', resumo: 'R', tema: 'Habitação', verificadoEm: dia('2026-12-30'), correcoes: [{ data: dia('2027-01-01') }], artigo, fontes: [{ url: 'https://ine.pt/' }] },
};

it('a data de alteração é a da última correção', () => {
  expect(alteradoEm(verificacao.data)).toEqual(dia('2027-01-01'));
  expect(alteradoEm({ verificadoEm: dia('2027-01-02'), correcoes: [{ data: dia('2027-01-01') }] })).toEqual(dia('2027-01-02'));
});
it('todos os links do próprio site vêm de SITE.url', () => {
  const [a, caminho] = dadosVerificacao(verificacao) as any[];
  expect(a).toMatchObject({ '@type': 'Article', url: `${SITE.url}/habitacao/x/`, image: `${SITE.url}/partilha/habitacao/x.png`, dateModified: '2027-01-01' });
  expect(caminho.itemListElement.map((i: any) => i.item)).toEqual(['/', '/habitacao/', '/habitacao/x/'].map((h) => SITE.url + h));
});
it('um mito tem um só ClaimReview, com o nome da classificação e sem nota em números', () => {
  const mito = { pergunta: 'P?', ideia: 'I', resposta: 'R', tema: 'Saúde', verificadoEm: dia('2027-01-01'), classificacao: 'nao-verificavel' as const, correcoes: [], fontes: [] };
  const nos = dadosMito({ href: '/mitos/x/', data: mito }) as any[];
  const revisoes = nos.filter((n) => n['@type'] === 'ClaimReview');
  expect(revisoes).toHaveLength(1);
  expect(revisoes[0].reviewRating).toEqual({ '@type': 'Rating', alternateName: 'Não verificável' });
  expect(nos[0].datePublished).toBe('2027-01-01');
  const revisto = dadosMito({ href: '/mitos/x/', data: { ...mito, correcoes: [{ data: dia('2027-01-03') }] } }) as any[];
  expect(revisto[0]).not.toHaveProperty('datePublished');
});
it('um texto não consegue fechar a etiqueta dos dados estruturados', () => {
  const s = jsonLd([{ name: '</script><b>' }]);
  expect(s).not.toContain('<');
  expect(JSON.parse(s)['@graph'][0].name).toBe('</script><b>');
});
it('o mapa do site só tem data quando há uma certa', () => {
  const x = sitemap([{ href: '/a/', alterado: dia('2027-01-01') }, { href: '/b/' }], 'https://exemplo.pt');
  expect(x).toContain('<url><loc>https://exemplo.pt/a/</loc><lastmod>2027-01-01</lastmod></url>');
  expect(x).toContain('<url><loc>https://exemplo.pt/b/</loc></url>');
});
it('«Mais sobre» dá a volta à lista e nunca repete a própria página', () => {
  const lista = ['a', 'b', 'c'].map((id) => ({ id }));
  expect(seguintes(lista, lista[1]).map((o) => o.id)).toEqual(['c', 'a']);
  expect(seguintes(lista, lista[2], 1).map((o) => o.id)).toEqual(['a']);
  expect(seguintes([lista[0]], lista[0])).toEqual([]);
});
it('a imagem usa as cores do modo claro do site', () => {
  const css = readFileSync(new URL('../src/styles/site.css', import.meta.url), 'utf8');
  const cor = (nome: string) => css.match(new RegExp(`--${nome}: light-dark\\((#\\w+)`))?.[1];
  for (const [nome, valor] of Object.entries(CORES)) expect(cor(nome) ?? cor('suave'), nome).toBe(valor);
});
it('o título encolhe com o comprimento', () => {
  expect(imagemDe('/mitos/x/')).toBe('/partilha/mitos/x.png');
  expect(tamanhoTitulo('a'.repeat(120))).toBeLessThan(tamanhoTitulo('a'.repeat(50)));
});
