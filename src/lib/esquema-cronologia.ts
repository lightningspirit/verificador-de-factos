// Separado de ./cronologia, que corre também no browser do leitor: a biblioteca de validação só serve para o build.
import { z } from 'astro/zod';
import { PAISES } from './cronologia';

const texto = z.string().trim().min(1);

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
  /** O marco de que a página trata. Fica realçado. */
  destaque: z.boolean().default(false),
  /** Aparece antes de o leitor abrir a lista completa. */
  essencial: z.boolean().default(false),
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
  .refine((c) => c.marcos.filter((m) => m.destaque).length <= 1, 'Só um marco pode ter destaque')
  .refine((c) => {
    const n = c.marcos.filter((m) => m.essencial).length;
    return n === 0 || (n >= 4 && n <= 12);
  }, 'Os marcos essenciais são entre 4 e 12, ou nenhum')
  .refine((c) => !c.marcos.some((m) => m.essencial) || c.marcos.every((m) => !m.destaque || m.essencial), 'O marco em destaque também é essencial');

export type Cronologia = z.infer<typeof esquemaCronologia>;
export type Marco = Cronologia['marcos'][number];
