/** Limites do gráfico, em watts por metro quadrado. */
export const MINIMO = 0.001;
export const MAXIMO = 1000;

export type Escala = 'passos' | 'real';

/** Posição no gráfico, de 0 a 100. Em «passos», cada marca vale dez vezes a anterior. */
export function posicao(valor: number, escala: Escala): number {
  const p = escala === 'real' ? valor / MAXIMO : Math.log10(valor / MINIMO) / Math.log10(MAXIMO / MINIMO);
  return +(100 * Math.min(1, Math.max(0, p))).toFixed(3);
}

const algarismos = (n: number, quantos: number) => Number(n.toPrecision(quantos));
export const numeroCurto = (n: number) => String(algarismos(n, 2)).replace('.', ',');
export const potencia = (n: number) => String(algarismos(n, 3)).replace('.', ',');

/** Quantas vezes um valor é maior ou menor do que o da comparação. */
export function comparar(valor: number, base: number): string {
  const r = Math.max(valor, base) / Math.min(valor, base);
  if (r < 1.5) return 'quase igual';
  return `${numeroCurto(r)} vezes ${valor > base ? 'mais' : 'menos'}`;
}
