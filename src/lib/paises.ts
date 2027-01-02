export type Medida = 'euros' | 'poder';
export interface Linha { nome: string; euros: number; poder: number; media?: boolean }

/** Do valor mais alto para o mais baixo. A média entra na ordem, mas não ocupa um lugar. */
export function ordenar<T extends Linha>(linhas: readonly T[], medida: Medida): (T & { lugar: number | null })[] {
  let lugar = 0;
  return linhas.toSorted((a, b) => b[medida] - a[medida]).map((l) => ({ ...l, lugar: l.media ? null : ++lugar }));
}

/** 26202 → «26 202», com um espaço que não parte a linha. */
export const milhares = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0');

/** A diferença para o país da página, em percentagem do valor desse país. */
export function diferenca(valor: number, base: number): string {
  const p = Math.round(Math.abs(valor / base - 1) * 100);
  return p === 0 ? 'quase igual' : `${valor > base ? 'mais' : 'menos'} ${p}%`;
}

/** Quantos países ficam acima e abaixo do país da página. A média não conta. */
export function contar(linhas: readonly Linha[], nome: string, medida: Medida) {
  const base = linhas.find((l) => l.nome === nome)![medida];
  const outros = linhas.filter((l) => !l.media && l.nome !== nome);
  return { acima: outros.filter((l) => l[medida] > base).length, abaixo: outros.filter((l) => l[medida] < base).length };
}
