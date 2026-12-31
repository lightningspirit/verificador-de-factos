import { expect, it } from 'vitest';
import { alternar, contem, escrever, ler } from '../src/lib/guardados';

const armazem = (inicial: string | null = null) => {
  let v = inicial;
  return { getItem: () => v, setItem: (_: string, x: string) => void (v = x) };
};
const item = { id: 'a-1', titulo: 'T', indice: 7, data: '2026-12-30' };

it('guarda, lê e retira', () => {
  const a = armazem();
  expect(escrever(a, alternar(ler(a), item))).toBe(true);
  expect(contem(ler(a), 'a-1')).toBe(true);
  escrever(a, alternar(ler(a), item));
  expect(ler(a)).toEqual([]);
});
it('ignora dados corrompidos e ids inválidos', () => {
  expect(ler(armazem('{x'))).toEqual([]);
  expect(ler(armazem('{"a":1}'))).toEqual([]);
  expect(ler(armazem(JSON.stringify([null, { ...item, id: '../x' }, item])))).toEqual([item]);
});
it('aceita meios pontos e recusa outros decimais ou valores fora da escala', () => {
  const com = (indice: number) => ({ ...item, indice });
  expect(ler(armazem(JSON.stringify([com(8.5), com(8.3), com(9.5), com(-0.5)])))).toEqual([com(8.5)]);
});
it('não falha se o browser bloquear o armazenamento', () => {
  const falha = { getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); } };
  expect(ler(falha)).toEqual([]);
  expect(escrever(falha, [item])).toBe(false);
});
