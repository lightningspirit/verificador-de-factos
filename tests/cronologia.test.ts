import { expect, it } from 'vitest';
import { dataMarco, decada, grupoDe, mostra, porPeriodo, visivel, vistaAssuntos, vistaPaises } from '../src/lib/cronologia';
import { esquemaCronologia, esquemaCronologiaAssuntos, esquemaCronologiaTematica } from '../src/lib/esquema-cronologia';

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
  expect(porPeriodo([{ data: '1959-10' }, { data: '1961-04-12' }, { data: '1969' }]).map(([d, m]) => [d, m.length])).toEqual([[1950, 1], [1960, 2]]);
  expect(porPeriodo([{ data: '2025-02' }, { data: '2025-03-25' }, { data: '2026' }], 'ano').map(([d, m]) => [d, m.length])).toEqual([[2025, 2], [2026, 1]]);
});
it('a Rússia fica no mesmo filtro da União Soviética', () => {
  expect(grupoDe('Rússia')).toBe(grupoDe('URSS'));
});
it('um marco de dois países aparece com qualquer um deles', () => {
  const m = { grupos: ['eua', 'urss'], lua: false, pessoas: true };
  expect(mostra(m, filtro(['urss']))).toBe(true);
  expect(mostra(m, filtro(['china']))).toBe(false);
  expect(mostra(m, filtro([]))).toBe(false);
});
it('os filtros da Lua e das pessoas somam-se ao dos países', () => {
  const m = { grupos: ['eua'], lua: true, pessoas: false };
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
  const m = { grupos: ['china'], lua: true, pessoas: false };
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

const tematica = (muda = {}, ultimo = {}) => ({
  titulo: 'T', intro: 'I', criterio: 'C', assuntos: [{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }],
  marcos: Array.from({ length: 8 }, (_, i) => ({ data: String(2010 + i), assuntos: i ? ['a'] : ['a', 'b'], titulo: 'T', texto: 'X', fontes: ['f'], ...(i === 7 ? ultimo : {}) })),
  verificadoEm: '2027-01-02', dadosAte: '2027-01-02', modelo: { nome: 'M', id: 'm-1' },
  fontes: [{ id: 'f', entidade: 'E', titulo: 'T', url: 'https://example.org/', tipo: 'primaria' }],
  ...muda,
});
const validaTematica = (...a: Parameters<typeof tematica>) => esquemaCronologiaTematica.safeParse(tematica(...a)).success;
it('numa temática, cada marco tem assuntos e fontes que existem', () => {
  expect(validaTematica()).toBe(true);
  expect(validaTematica({}, { assuntos: ['c'] })).toBe(false);
  expect(validaTematica({}, { fontes: ['g'] })).toBe(false);
  expect(validaTematica({}, { data: '2009' })).toBe(false);
  expect(validaTematica({ assuntos: [{ id: 'a', nome: 'A' }, { id: 'b', nome: 'B' }, { id: 'c', nome: 'C' }] })).toBe(false);
  expect(validaTematica({ fontes: [{ ...tematica().fontes[0], tipo: 'secundaria' }] })).toBe(false);
});
it('a mesma vista serve países e assuntos', () => {
  const lua = vistaPaises(esquemaCronologia.parse({ titulo: 'T', intro: 'I', criterio: 'C', marcos: oito({ paises: ['URSS', 'Rússia'] }) })).marcos[7];
  expect([lua.grupos, lua.etiquetas]).toEqual([['urss'], ['URSS', 'Rússia']]);
  const t = vistaAssuntos(esquemaCronologiaTematica.parse(tematica())).marcos[0];
  expect([t.grupos, t.etiquetas]).toEqual([['a', 'b'], ['A', 'B']]);
});
it('num mito, a cronologia com assuntos usa as fontes do mito', () => {
  const { verificadoEm, dadosAte, modelo, fontes, ...mito } = tematica() as Record<string, unknown>;
  expect(esquemaCronologiaAssuntos.safeParse(mito).success).toBe(true);
  expect(esquemaCronologiaAssuntos.safeParse({ ...mito, fontes }).success).toBe(false);
  expect(esquemaCronologiaAssuntos.safeParse({ ...mito, assuntos: [{ id: 'x', nome: 'X' }, { id: 'y', nome: 'Y' }] }).success).toBe(false);
});
