import { z } from 'astro/zod';

const texto = z.string().trim().min(1);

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

const esquemaMarco = z.strictObject({
  /** Ano, mês ou dia. Se as fontes dão dias diferentes, fica só o mês. */
  data: z.string().regex(/^(19|20)\d{2}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/, 'Use AAAA, AAAA-MM ou AAAA-MM-DD'),
  paises: z.array(z.enum(PAISES)).min(1).max(3),
  titulo: texto.max(70),
  texto: texto.max(220),
  /** A missão foi à Lua: à órbita, à superfície ou de passagem. */
  lua: z.boolean().default(false),
  /** Ia gente a bordo. */
  pessoas: z.boolean().default(false),
  /** O marco de que a página trata. Fica aberto e realçado. */
  destaque: z.boolean().default(false),
  fontes: z.array(texto).min(1),
});

export const esquemaCronologia = z
  .strictObject({
    titulo: texto.max(80),
    intro: texto.max(240),
    /** Como se escolheram os marcos e o que fica de fora. */
    criterio: texto.max(400),
    marcos: z.array(esquemaMarco).min(8),
  })
  .refine((c) => c.marcos.every((m, i) => i === 0 || c.marcos[i - 1].data <= m.data), 'Os marcos ficam do mais antigo para o mais recente')
  .refine((c) => c.marcos.filter((m) => m.destaque).length <= 1, 'Só um marco pode ter destaque');

export type Cronologia = z.infer<typeof esquemaCronologia>;
export type Marco = Cronologia['marcos'][number];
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

/** Os marcos por década, pela ordem do ficheiro. */
export function porDecada<T extends { data: string }>(marcos: readonly T[]) {
  const grupos = new Map<number, T[]>();
  for (const m of marcos) grupos.set(decada(m.data), [...(grupos.get(decada(m.data)) ?? []), m]);
  return [...grupos];
}
