import { expect, it } from 'vitest';
import { esquemaPaises } from '../src/lib/esquema-paises';
import { contar, diferenca, milhares, ordenar } from '../src/lib/paises';

const pais = (nome: string, euros: number, poder = euros, essencial = true) => ({ nome, euros, poder, essencial });
const lista = [pais('A', 50, 30), pais('B', 40, 45), pais('C', 20, 25), pais('D', 10, 26), pais('E', 5, 5, false)];
const media = { nome: 'Média', euros: 30, poder: 30 };
const valido = (muda = {}) => esquemaPaises.safeParse({ titulo: 'T?', intro: 'I', ano: 2025, base: 'C', media, lista, nota: 'N', fontes: ['a'], ...muda }).success;

it('ordena por medida e não dá lugar à média', () => {
  const l = [...lista, { ...media, media: true }];
  expect(ordenar(l, 'euros').map((x) => [x.nome, x.lugar])).toEqual([['A', 1], ['B', 2], ['Média', null], ['C', 3], ['D', 4], ['E', 5]]);
  expect(ordenar(l, 'poder').find((x) => x.nome === 'C')!.lugar).toBe(4);
  expect(contar(l, 'C', 'euros')).toEqual({ acima: 2, abaixo: 2 });
  expect(contar(l, 'C', 'poder')).toEqual({ acima: 3, abaixo: 1 });
});
it('escreve os milhares e a diferença', () => {
  expect(milhares(26202)).toBe('26\u00a0202');
  expect(diferenca(41464, 26202)).toBe('mais 58%');
  expect(diferenca(25755, 26202)).toBe('menos 2%');
  expect(diferenca(1001, 1000)).toBe('quase igual');
});
it('recusa países repetidos e uma base que não é essencial', () => {
  expect(valido()).toBe(true);
  expect(valido({ lista: [...lista, pais('A', 1)] })).toBe(false);
  expect(valido({ base: 'E' })).toBe(false);
  expect(valido({ base: 'Z' })).toBe(false);
});
