import { expect, it } from 'vitest';
import { aoNascer, type Pais } from '../src/lib/nascimento';
import { esquemaNascimento } from '../src/lib/esquema-nascimento';

const regra = (muda: Partial<Pais> = {}): Pais => ({ sempre: false, residencia: [], progenitorNascido: false, declaracao: false, ...muda });
const s = (anos = 0, permanente = false, progenitorNascido = false) => ({ anos, permanente, progenitorNascido });
const pais = (muda = {}) => ({ nome: 'A', regra: 'R', depois: 'D', fontes: ['a'], ...muda });
const valido = (muda = {}) => esquemaNascimento.safeParse({ criterio: 'C', paises: [pais(muda), pais(), pais(), pais()] }).success;

it('basta nascer, ou nunca basta', () => {
  expect(aoNascer(regra({ sempre: true }), s())).toBe('sim');
  expect(aoNascer(regra(), s(10, true, true))).toBe('nao');
});
it('conta os anos de residência a partir do limite', () => {
  const p = regra({ residencia: [{ anos: 5, permanente: false }], declaracao: true });
  expect(aoNascer(p, s(4))).toBe('nao');
  expect(aoNascer(p, s(5))).toBe('declarar');
});
it('pede residência permanente quando a lei a pede', () => {
  const p = regra({ residencia: [{ anos: 5, permanente: true }] });
  expect(aoNascer(p, s(10))).toBe('nao');
  expect(aoNascer(p, s(5, true))).toBe('sim');
});
it('basta cumprir uma das condições de residência', () => {
  const p = regra({ residencia: [{ anos: 3, permanente: false }, { anos: 0, permanente: true }] });
  expect([aoNascer(p, s(2)), aoNascer(p, s(3)), aoNascer(p, s(0, true))]).toEqual(['nao', 'sim', 'sim']);
});
it('um dos pais ter nascido no país dispensa a declaração', () => {
  const p = regra({ residencia: [{ anos: 5, permanente: false }], declaracao: true, progenitorNascido: true });
  expect(aoNascer(p, s(0, false, true))).toBe('sim');
});
it('recusa regras que se contradizem', () => {
  expect(valido()).toBe(true);
  expect(valido({ lingua: 'L' })).toBe(true);
  expect(valido({ sempre: true })).toBe(true);
  expect(valido({ sempre: true, progenitorNascido: true })).toBe(false);
  expect(valido({ declaracao: true })).toBe(false);
});
