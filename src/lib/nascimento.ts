import { z } from 'astro/zod';

const texto = z.string().trim().min(1);

/** O que a lei de um país pede para um filho de pais estrangeiros ser cidadão ao nascer. */
const esquemaPais = z
  .strictObject({
    nome: texto.max(30),
    /** Basta nascer no país, seja qual for a situação dos pais. */
    sempre: z.boolean().default(false),
    /** Residência legal de um dos pais: quantos anos, e se tem de ser permanente. Basta cumprir uma das linhas. */
    residencia: z.array(z.strictObject({ anos: z.number().int().min(0).max(10), permanente: z.boolean().default(false) })).default([]),
    /** Conta também se um dos pais já nasceu no país. */
    progenitorNascido: z.boolean().default(false),
    /** Pela via da residência, é preciso declarar que se quer a nacionalidade. */
    declaracao: z.boolean().default(false),
    regra: texto.max(220),
    /** O que a criança pode fazer mais tarde, se não for cidadã ao nascer. */
    depois: texto.max(260).optional(),
    /** Se é preciso provar que se sabe a língua, ao nascer e mais tarde. */
    lingua: texto.max(260).optional(),
    fontes: z.array(texto).min(1),
  })
  .refine((p) => !p.sempre || (!p.residencia.length && !p.progenitorNascido && !p.declaracao), 'Se basta nascer, não há outras condições')
  .refine((p) => !p.declaracao || p.residencia.length > 0, 'A declaração só se usa com a residência');

export const esquemaNascimento = z.strictObject({ criterio: texto.max(400), paises: z.array(esquemaPais).min(4) });

export type Pais = Pick<z.infer<typeof esquemaPais>, 'sempre' | 'residencia' | 'progenitorNascido' | 'declaracao'>;
export type Situacao = { anos: number; permanente: boolean; progenitorNascido: boolean };
export type Estado = 'sim' | 'declarar' | 'nao';

export const ESTADOS: Record<Estado, string> = { sim: 'Sim, ao nascer', declarar: 'Sim, se for declarado', nao: 'Não ao nascer' };

export function aoNascer(p: Pais, s: Situacao): Estado {
  if (p.sempre || (p.progenitorNascido && s.progenitorNascido)) return 'sim';
  if (!p.residencia.some((r) => s.anos >= r.anos && (s.permanente || !r.permanente))) return 'nao';
  return p.declaracao ? 'declarar' : 'sim';
}
