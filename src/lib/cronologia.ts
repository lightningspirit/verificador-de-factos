import type { Cronologia, CronologiaTematica, Marco } from './esquema-cronologia';

export const PAISES = ['URSS', 'Rússia', 'EUA', 'Europa', 'China', 'Índia'] as const;
export type Pais = (typeof PAISES)[number];

/** Os filtros da cronologia. A Rússia continua o programa da União Soviética. */
export const GRUPOS = [
  { id: 'urss', nome: 'URSS e Rússia', paises: ['URSS', 'Rússia'] },
  { id: 'eua', nome: 'EUA', paises: ['EUA'] },
  { id: 'europa', nome: 'Europa', paises: ['Europa'] },
  { id: 'china', nome: 'China', paises: ['China'] },
  { id: 'india', nome: 'Índia', paises: ['Índia'] },
] as const satisfies readonly { id: string; nome: string; paises: readonly Pais[] }[];

export type Filtro = { grupos: ReadonlySet<string>; lua: boolean; pessoas: boolean };

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

/** «4 out. 1957», «set. 1959» ou «1970», conforme o que a data diz. */
export function dataMarco(data: string) {
  const [ano, mes, dia] = data.split('-');
  return [dia && String(Number(dia)), mes && MESES[Number(mes) - 1], ano].filter(Boolean).join(' ');
}

export const decada = (data: string) => Math.floor(Number(data.slice(0, 4)) / 10) * 10;

export const grupoDe = (p: Pais) => GRUPOS.find((g) => (g.paises as readonly Pais[]).includes(p))!.id;

/** O que os filtros precisam de saber de cada marco. Nas temáticas, os grupos são assuntos. Na Lua, são países. */
export type MarcoFiltro = { grupos: readonly string[]; lua: boolean; pessoas: boolean; essencial: boolean };

/** Um marco de vários grupos aparece se um deles estiver escolhido. */
export const mostra = (m: Omit<MarcoFiltro, 'essencial'>, f: Filtro) =>
  m.grupos.some((g) => f.grupos.has(g)) && (!f.lua || m.lua) && (!f.pessoas || m.pessoas);

/** Fechada, a cronologia mostra só os marcos essenciais, sem filtros. Aberta, mostra o que os filtros deixam. */
export const visivel = (m: MarcoFiltro, f: Filtro, tudo: boolean) =>
  tudo ? mostra(m, f) : m.essencial;

/** Os marcos por década ou por ano, pela ordem do ficheiro. */
export function porPeriodo<T extends { data: string }>(marcos: readonly T[], periodo: 'decada' | 'ano' = 'decada') {
  const de = (m: T) => (periodo === 'ano' ? Number(m.data.slice(0, 4)) : decada(m.data));
  const grupos = new Map<number, T[]>();
  for (const m of marcos) grupos.set(de(m), [...(grupos.get(de(m)) ?? []), m]);
  return [...grupos];
}

/** O que o componente mostra, igual para os mitos e para as temáticas. */
export type Vista = {
  titulo: string;
  intro: string;
  criterio: string;
  periodo: 'decada' | 'ano';
  /** O que os filtros separam, no singular e no plural. */
  filtro: readonly [string, string];
  grupos: readonly { id: string; nome: string }[];
  marcos: readonly (Omit<Marco, 'paises'> & { grupos: readonly string[]; etiquetas: readonly string[] })[];
};

export const vistaPaises = (c: Cronologia): Vista => ({
  ...c,
  periodo: 'decada',
  filtro: ['país', 'Países'],
  grupos: GRUPOS,
  marcos: c.marcos.map((m) => ({ ...m, grupos: [...new Set(m.paises.map(grupoDe))], etiquetas: m.paises })),
});

export const vistaAssuntos = (c: CronologiaTematica): Vista => ({
  ...c,
  filtro: ['assunto', 'Assuntos'],
  grupos: c.assuntos,
  marcos: c.marcos.map((m) => ({
    ...m, lua: false, pessoas: false, destaque: false, grupos: m.assuntos, etiquetas: m.assuntos.map((id) => c.assuntos.find((a) => a.id === id)!.nome),
  })),
});
