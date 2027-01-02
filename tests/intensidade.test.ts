import { expect, it } from 'vitest';
import { esquemaIntensidade } from '../src/lib/esquema-intensidade';
import { comparar, posicao, potencia } from '../src/lib/intensidade';

const emissor = (id: string, muda = {}) => ({ id, nome: id, tipo: 'radio', onde: 'a 1 metro', valor: 1, obtido: 'medido', texto: 'T', fontes: ['a'], ...muda });
const valido = (muda = {}) =>
  esquemaIntensidade.safeParse({ intro: 'I', base: 'x', limite: { valor: 10, texto: 'L', fontes: ['a'] }, emissores: [emissor('x'), emissor('y'), emissor('z')], criterio: 'C', ...muda }).success;

it('na escala por passos, cada dez vezes avança o mesmo', () => {
  expect([0.001, 0.01, 1, 1000].map((v) => posicao(v, 'passos'))).toEqual([0, 16.667, 50, 100]);
});
it('em tamanho real, a posição é proporcional ao valor', () => {
  expect([0.457, 500, 1000].map((v) => posicao(v, 'real'))).toEqual([0.046, 50, 100]);
});
it('diz quantas vezes mais ou menos, com dois algarismos', () => {
  expect(comparar(1000, 0.457)).toBe('2200 vezes mais');
  expect(comparar(0.1, 0.457)).toBe('4,6 vezes menos');
  expect(comparar(0.1, 0.087)).toBe('quase igual');
  expect(potencia(0.457)).toBe('0,457');
});
it('recusa valores fora da escala, ids repetidos e uma comparação que não existe', () => {
  expect(valido()).toBe(true);
  expect(valido({ base: 'w' })).toBe(false);
  const essenciais = [...'abc'].map((id) => emissor(id, { essencial: true }));
  expect(valido({ base: 'a', emissores: [...essenciais, emissor('x')] })).toBe(true);
  expect(valido({ base: 'x', emissores: [...essenciais, emissor('x')] })).toBe(false);
  expect(valido({ emissores: [emissor('x'), emissor('x'), emissor('z')] })).toBe(false);
  expect(valido({ emissores: [emissor('x', { valor: 5000 }), emissor('y'), emissor('z')] })).toBe(false);
});
