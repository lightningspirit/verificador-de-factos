import { expect, it } from 'vitest';
import { hrefPagina, numeros, paginar } from '../src/lib/paginas';

it('divide a lista sem perder nem repetir itens', () => {
  expect(paginar([1, 2, 3, 4, 5], 2)).toEqual([
    { atual: 1, total: 3, itens: [1, 2] },
    { atual: 2, total: 3, itens: [3, 4] },
    { atual: 3, total: 3, itens: [5] },
  ]);
});
it('não cria uma página vazia no fim, e uma lista vazia tem uma página', () => {
  expect(paginar([1, 2, 3, 4], 2)).toHaveLength(2);
  expect(paginar([], 2)).toEqual([{ atual: 1, total: 1, itens: [] }]);
});
it('a página 1 usa o endereço da própria lista', () => {
  expect(hrefPagina('/noticias/', 1)).toBe('/noticias/');
  expect(hrefPagina('/noticias/', 2)).toBe('/noticias/pagina/2/');
  expect(hrefPagina('/habitacao/', 3)).toBe('/habitacao/pagina/3/');
});
it('omite as páginas distantes, mas nunca uma só', () => {
  expect(numeros(1, 2)).toEqual([1, 2]);
  expect(numeros(3, 5)).toEqual([1, 2, 3, 4, 5]);
  expect(numeros(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(numeros(1, 10)).toEqual([1, 2, null, 10]);
  expect(numeros(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
});
