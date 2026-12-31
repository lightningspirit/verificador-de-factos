import { expect, it } from 'vitest';
import { categorias, redirecionamentos, slugTema, temaValido } from '../src/lib/temas';

it('faz o endereço da categoria sem acentos, espaços nem maiúsculas', () => {
  expect(slugTema('Habitação')).toBe('habitacao');
  expect(slugTema(' Ciência & Saúde ')).toBe('ciencia-saude');
});
it('conta os artigos de cada categoria, por ordem alfabética', () => {
  expect(categorias(['Habitação', 'Educação', 'Água', 'Habitação'])).toEqual([
    { nome: 'Água', slug: 'agua', total: 1 },
    { nome: 'Educação', slug: 'educacao', total: 1 },
    { nome: 'Habitação', slug: 'habitacao', total: 2 },
  ]);
});
it('recusa duas grafias para o mesmo endereço', () => {
  expect(() => categorias(['Habitação', 'habitacao'])).toThrow('«Habitação» e «habitacao»');
});
it('redireciona o endereço antigo de cada artigo e ignora as outras páginas', () => {
  expect(redirecionamentos(['', 'metodo/', 'metodo/x/', 'noticias/', 'noticias/pagina/2/', 'afirmacoes/', 'habitacao/', 'habitacao/pagina/2/', 'habitacao/prr-1/'])).toBe(
    '/pagina/* /noticias/pagina/:splat 302\n/verificacoes/prr-1 /habitacao/prr-1/ 302\n/verificacoes/prr-1/ /habitacao/prr-1/ 302\n',
  );
});
it('não deixa uma categoria ocupar o endereço das secções', () => {
  expect(temaValido('Notícias')).toBe(false);
  expect(temaValido('Afirmações')).toBe(false);
  expect(temaValido('Habitação')).toBe(true);
});
