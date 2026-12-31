import { expect, it } from 'vitest';
import { corresponde, registos } from '../src/lib/pesquisa';
import { temaValido } from '../src/lib/temas';

const v = {
  href: '/habitacao/casas/',
  resultado: { indice: 6.5 as number | null },
  data: {
    titulo: 'O número está errado',
    resumo: 'O total é outro.',
    tema: 'Habitação',
    artigo: { titulo: 'Casas a mais', orgao: 'Jornal', publicadoEm: new Date('2026-12-30') },
    pessoas: [{ nome: 'Ana Silva' }],
    afirmacoes: [{ texto: 'Há 10 casas', citado: 'Ana Silva', explicacao: 'O INE conta 8.', classificacao: 'nao-verificavel' as const }],
  },
};

it('cria um registo para a verificação e um para cada afirmação', () => {
  const [artigo, afirmacao, ...resto] = registos(v);
  expect(resto).toEqual([]);
  expect(artigo).toMatchObject({ url: '/habitacao/casas/', filtros: { tipo: 'verificacao', indice: '6,5', tema: 'Habitação', data: '2026-12-30' } });
  expect(artigo.conteudo).toBe('O número está errado. O total é outro. Casas a mais. Jornal. Habitação');
  expect(afirmacao).toMatchObject({
    url: '/habitacao/casas/#afirmacao-1',
    titulo: 'Há 10 casas',
    conteudo: 'Há 10 casas. Ana Silva. O INE conta 8.',
    filtros: { tipo: 'afirmacao', artigo: 'O número está errado', classificacao: 'Não verificável' },
  });
});
it('deixa o índice vazio quando não há índice', () => {
  expect(registos({ ...v, resultado: { indice: null } })[0].filtros.indice).toBe('');
});
it('aceita acentos, maiúsculas e plurais, e recusa palavras que o texto não tem', () => {
  expect(corresponde('HABITACAO', 'A habitação pública')).toBe(true);
  expect(corresponde('mísseis', 'Um missil')).toBe(true);
  expect(corresponde('«dois milhões»', 'São 2 ou dois milhoes')).toBe(true);
  expect(corresponde('xyzabc', 'Publicou no X')).toBe(false);
  expect(corresponde('habitação xyzabc', 'A habitação no X')).toBe(false);
});
it('não deixa um tema ocupar os endereços da pesquisa', () => {
  expect(temaValido('Pesquisa')).toBe(false);
  expect(temaValido('Pagefind')).toBe(false);
});
