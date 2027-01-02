// Separado de ./cronologia, que corre também no browser do leitor: a biblioteca de validação só serve para o build.
import { z } from 'astro/zod';
import { PAISES } from './cronologia';
import { esquemaVerificacao } from './esquema';

const texto = z.string().trim().min(1);
const { verificadoEm, dadosAte, modelo, fontes: listaFontes } = esquemaVerificacao.shape;

/** O que todos os marcos têm, nos mitos e nas temáticas. */
const base = {
  /** Ano, mês ou dia. Se as fontes dão dias diferentes, fica só o mês. */
  data: z.string().regex(/^(1[5-9]|20)\d{2}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/, 'Use AAAA, AAAA-MM ou AAAA-MM-DD'),
  titulo: texto.max(70),
  texto: texto.max(220),
  /** Aparece antes de o leitor abrir a lista completa. */
  essencial: z.boolean().default(false),
  fontes: z.array(texto).min(1),
};

const esquemaMarco = z.strictObject({
  ...base,
  paises: z.array(z.enum(PAISES)).min(1).max(3),
  /** A missão foi à Lua: à órbita, à superfície ou de passagem. */
  lua: z.boolean().default(false),
  /** Ia gente a bordo. */
  pessoas: z.boolean().default(false),
  /** O marco de que a página trata. Fica realçado. */
  destaque: z.boolean().default(false),
});

const emOrdem = (c: { marcos: { data: string }[] }) => c.marcos.every((m, i) => i === 0 || c.marcos[i - 1].data <= m.data);
const contaEssenciais = (c: { marcos: { essencial: boolean }[] }) => {
  const n = c.marcos.filter((m) => m.essencial).length;
  return n === 0 || (n >= 4 && n <= 12);
};
const ERRO_ORDEM = 'Os marcos ficam do mais antigo para o mais recente';
const ERRO_ESSENCIAIS = 'Os marcos essenciais são entre 4 e 12, ou nenhum';

export const esquemaCronologia = z
  .strictObject({
    titulo: texto.max(80),
    intro: texto.max(240),
    /** Como se escolheram os marcos e o que fica de fora. */
    criterio: texto.max(400),
    marcos: z.array(esquemaMarco).min(8),
  })
  .refine(emOrdem, ERRO_ORDEM)
  .refine((c) => c.marcos.filter((m) => m.destaque).length <= 1, 'Só um marco pode ter destaque')
  .refine(contaEssenciais, ERRO_ESSENCIAIS)
  .refine((c) => !c.marcos.some((m) => m.essencial) || c.marcos.every((m) => !m.destaque || m.essencial), 'O marco em destaque também é essencial');

export type Cronologia = z.infer<typeof esquemaCronologia>;
export type Marco = Cronologia['marcos'][number];

/** Cronologia de uma temática: os filtros são assuntos, escritos no ficheiro, e as fontes são próprias. */
export const esquemaCronologiaTematica = z
  .strictObject({
    titulo: texto.max(80),
    intro: texto.max(240),
    criterio: texto.max(400),
    /** Décadas para uma história longa, anos para uma curta. */
    periodo: z.enum(['decada', 'ano']).default('decada'),
    assuntos: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9-]+$/), nome: texto.max(30) })).min(2).max(6),
    marcos: z.array(z.strictObject({ ...base, assuntos: z.array(texto).min(1).max(3) })).min(8),
    verificadoEm,
    dadosAte,
    modelo,
    fontes: listaFontes,
  })
  .refine(emOrdem, ERRO_ORDEM)
  .refine(contaEssenciais, ERRO_ESSENCIAIS)
  .superRefine((c, ctx) => {
    const erro = (message: string) => ctx.addIssue({ code: 'custom', path: ['marcos'], message });
    const assuntos = c.assuntos.map((a) => a.id);
    const ids = c.fontes.map((f) => f.id);
    const usados = new Set(c.marcos.flatMap((m) => m.assuntos));
    const usadas = new Set(c.marcos.flatMap((m) => m.fontes));
    if (new Set(assuntos).size !== assuntos.length) erro('Há assuntos com o mesmo id');
    if (new Set(ids).size !== ids.length) erro('Há fontes com o mesmo id');
    for (const id of usados) if (!assuntos.includes(id)) erro(`O assunto «${id}» não existe`);
    for (const id of assuntos) if (!usados.has(id)) erro(`O assunto «${id}» não é usado`);
    for (const id of usadas) if (!ids.includes(id)) erro(`A fonte «${id}» não existe`);
    for (const id of ids) if (!usadas.has(id)) erro(`A fonte «${id}» não é usada`);
    if (!c.fontes.some((f) => f.tipo === 'primaria')) erro('A cronologia precisa de uma fonte primária');
  });
export type CronologiaTematica = z.infer<typeof esquemaCronologiaTematica>;
