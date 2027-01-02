import { expect, it } from 'vitest';
import { dataMarco, decada, grupoDe, mostra, porDecada, visivel } from '../src/lib/cronologia';
import { esquemaCronologia } from '../src/lib/esquema-cronologia';

const marco = (muda = {}) => ({ data: '1969-07-20', paises: ['EUA'], titulo: 'T', texto: 'X', fontes: ['a'], ...muda });
const valida = (marcos: object[]) => esquemaCronologia.safeParse({ titulo: 'T', intro: 'I', criterio: 'C', marcos }).success;
const oito = (muda = {}) => [...Array.from({ length: 7 }, () => marco({ data: '1960' })), marco(muda)];
const filtro = (grupos: string[], lua = false, pessoas = false) => ({ grupos: new Set(grupos), lua, pessoas });

it('escreve a data com o rigor que ela tem', () => {
  expect(dataMarco('1957-10-04')).toBe('4 out. 1957');
  expect(dataMarco('1959-09')).toBe('set. 1959');
  expect(dataMarco('2026-05')).toBe('maio 2026');
  expect(dataMarco('1970')).toBe('1970');
});
it('junta os marcos por década, pela ordem do ficheiro', () => {
  expect(decada('1969-07-20')).toBe(1960);
  expect(porDecada([{ data: '1959-10' }, { data: '1961-04-12' }, { data: '1969' }]).map(([d, m]) => [d, m.length])).toEqual([[1950, 1], [1960, 2]]);
});
it('a Rússia fica no mesmo filtro da União Soviética', () => {
  expect(grupoDe('Rússia')).toBe(grupoDe('URSS'));
});
it('um marco de dois países aparece com qualquer um deles', () => {
  const m = { paises: ['EUA', 'URSS'] as const, lua: false, pessoas: true };
  expect(mostra({ ...m, paises: [...m.paises] }, filtro(['urss']))).toBe(true);
  expect(mostra({ ...m, paises: [...m.paises] }, filtro(['china']))).toBe(false);
  expect(mostra({ ...m, paises: [...m.paises] }, filtro([]))).toBe(false);
});
it('os filtros da Lua e das pessoas somam-se ao dos países', () => {
  const m = { paises: ['EUA' as const], lua: true, pessoas: false };
  expect(mostra(m, filtro(['eua'], true))).toBe(true);
  expect(mostra(m, filtro(['eua'], true, true))).toBe(false);
});
it('recusa datas mal escritas, marcos fora de ordem e dois destaques', () => {
  expect(valida(oito())).toBe(true);
  expect(valida(oito({ data: '1969-7-20' }))).toBe(false);
  expect(valida(oito({ data: '1969-13' }))).toBe(false);
  expect(valida(oito({ data: '1959' }))).toBe(false);
  expect(valida(oito({ paises: ['Japão'] }))).toBe(false);
  expect(valida([...oito({ destaque: true }), marco({ destaque: true })])).toBe(false);
});
it('fechada, mostra só os marcos essenciais, sem contar com os filtros', () => {
  const m = { paises: ['China' as const], lua: true, pessoas: false };
  expect(visivel({ ...m, essencial: true }, filtro([]), false)).toBe(true);
  expect(visivel({ ...m, essencial: false }, filtro(['china']), false)).toBe(false);
  expect(visivel({ ...m, essencial: false }, filtro(['china']), true)).toBe(true);
  expect(visivel({ ...m, essencial: true }, filtro(['eua']), true)).toBe(false);
});
it('os marcos essenciais são entre 4 e 12 e incluem o destaque', () => {
  const com = (n: number, muda = {}) => [...Array.from({ length: n }, () => marco({ data: '1960', essencial: true })), ...Array.from({ length: 13 - n }, () => marco({ data: '1960' })), marco(muda)];
  expect(valida(com(4))).toBe(true);
  expect(valida(com(3))).toBe(false);
  expect(valida(com(13))).toBe(false);
  expect(valida(com(4, { destaque: true }))).toBe(false);
  expect(valida(com(4, { destaque: true, essencial: true }))).toBe(true);
});
