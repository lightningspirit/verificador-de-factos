import type { Marco } from './esquema-cronologia';

export type { Marco };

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

/** Um marco de vários países aparece se um deles estiver escolhido. */
export const mostra = (m: Pick<Marco, 'paises' | 'lua' | 'pessoas'>, f: Filtro) =>
  m.paises.some((p) => f.grupos.has(grupoDe(p))) && (!f.lua || m.lua) && (!f.pessoas || m.pessoas);

/** Fechada, a cronologia mostra só os marcos essenciais, sem filtros. Aberta, mostra o que os filtros deixam. */
export const visivel = (m: Pick<Marco, 'paises' | 'lua' | 'pessoas' | 'essencial'>, f: Filtro, tudo: boolean) =>
  tudo ? mostra(m, f) : m.essencial;

/** Os marcos por década, pela ordem do ficheiro. */
export function porDecada<T extends { data: string }>(marcos: readonly T[]) {
  const grupos = new Map<number, T[]>();
  for (const m of marcos) grupos.set(decada(m.data), [...(grupos.get(decada(m.data)) ?? []), m]);
  return [...grupos];
}
