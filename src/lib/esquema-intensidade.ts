// Separado de ./intensidade, que corre também no browser do leitor: a biblioteca de validação só serve para o build.
import { z } from 'astro/zod';
import { MAXIMO, MINIMO } from './intensidade';

const texto = z.string().trim().min(1);
/** Densidade de potência, em watts por metro quadrado. Tem de caber na escala do gráfico. */
const valor = z.number().min(MINIMO).max(MAXIMO);
const fontes = z.array(texto).min(1);

const esquemaEmissor = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nome: texto.max(40),
  /** Só as ondas de rádio se comparam com o limite legal do 5G. */
  tipo: z.enum(['radio', 'luz']),
  /** O que foi medido ou calculado, e a que distância. */
  onde: texto.max(80),
  valor,
  /** Como se chegou ao valor. */
  obtido: z.enum(['medido', 'estimado', 'calculado', 'referencia', 'indicado']),
  /** Só se o limite desta frequência não for o geral. */
  limite: valor.optional(),
  texto: texto.max(420),
  /** Outros valores da mesma fonte. */
  outros: z.array(z.strictObject({ onde: texto.max(60), valor })).default([]),
  /** Aparece antes de o leitor abrir a lista inteira. */
  essencial: z.boolean().default(false),
  fontes,
});

export const esquemaIntensidade = z
  .strictObject({
    intro: texto.max(320),
    /** Com que emissor se comparam os outros, ao abrir a página. */
    base: texto,
    limite: z.strictObject({ valor, texto: texto.max(420), fontes }),
    emissores: z.array(esquemaEmissor).min(3),
    /** O que não cabe no gráfico, por ser outra grandeza. */
    notas: z.array(z.strictObject({ titulo: texto.max(60), texto: texto.max(420), fontes })).default([]),
    criterio: texto.max(500),
  })
  .superRefine((d, ctx) => {
    const ids = d.emissores.map((e) => e.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: ['emissores'], message: 'Há emissores com o mesmo id' });
    if (!ids.includes(d.base)) ctx.addIssue({ code: 'custom', path: ['base'], message: `O emissor «${d.base}» não existe` });
    const essenciais = d.emissores.filter((e) => e.essencial);
    if (essenciais.length > 0 && (essenciais.length < 3 || essenciais.length > 6)) ctx.addIssue({ code: 'custom', path: ['emissores'], message: 'Os emissores essenciais são entre 3 e 6' });
    if (essenciais.length > 0 && !essenciais.some((e) => e.id === d.base)) ctx.addIssue({ code: 'custom', path: ['base'], message: 'O emissor da comparação também é essencial' });
  });
export type Intensidade = z.infer<typeof esquemaIntensidade>;

export const fontesIntensidade = (d: Intensidade) => [...d.limite.fontes, ...d.emissores.flatMap((e) => e.fontes), ...d.notas.flatMap((n) => n.fontes)];
