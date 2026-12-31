import type { Classificacao } from './indice';

export const TERCOS_POR_CLASSE: Record<Classificacao, number> = {
  confirmada: 3, desatualizada: 2, enganadora: 1, incorreta: 0, 'nao-verificavel': 0,
};
/** Terços sem arredondar: 37 dá «12 + 1/3». */
export function fracao(tercos: number) {
  const inteiro = Math.floor(tercos / 3);
  const resto = tercos % 3;
  if (!resto) return `${inteiro}`;
  return inteiro ? `${inteiro} + ${resto}/3` : `${resto}/3`;
}
