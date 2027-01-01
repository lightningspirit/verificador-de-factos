import type { Pais } from './esquema-nascimento';

export type { Pais };
export type Situacao = { anos: number; permanente: boolean; progenitorNascido: boolean };
export type Estado = 'sim' | 'declarar' | 'nao';

export const ESTADOS: Record<Estado, string> = { sim: 'Sim, ao nascer', declarar: 'Sim, se for declarado', nao: 'Não ao nascer' };

export function aoNascer(p: Pais, s: Situacao): Estado {
  if (p.sempre || (p.progenitorNascido && s.progenitorNascido)) return 'sim';
  if (!p.residencia.some((r) => s.anos >= r.anos && (s.permanente || !r.permanente))) return 'nao';
  return p.declaracao ? 'declarar' : 'sim';
}
