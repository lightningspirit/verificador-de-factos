export const POR_PAGINA = 8; // número par, para preencher as duas colunas

export interface Pagina<T> {
  atual: number;
  total: number;
  itens: T[];
}

/** Divide a lista em páginas. Uma lista vazia tem uma página sem itens. */
export function paginar<T>(lista: readonly T[], tamanho = POR_PAGINA): Pagina<T>[] {
  const total = Math.max(1, Math.ceil(lista.length / tamanho));
  return Array.from({ length: total }, (_, i) => ({
    atual: i + 1,
    total,
    itens: lista.slice(i * tamanho, (i + 1) * tamanho),
  }));
}

/** A página 1 é a própria lista: `/noticias/`, `/afirmacoes/` ou `/<tema>/`. */
export const hrefPagina = (base: string, n: number) => (n === 1 ? base : `${base}pagina/${n}/`);

/** Primeira, última, atual e vizinhas. `null` marca páginas omitidas. */
export function numeros(atual: number, total: number): (number | null)[] {
  const visiveis = [...new Set([1, atual - 1, atual, atual + 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  return visiveis.flatMap((n, i) => {
    const salto = i > 0 ? n - visiveis[i - 1] : 1;
    // Omitir uma só página ocupa o mesmo espaço do que mostrá-la.
    return salto === 1 ? [n] : salto === 2 ? [n - 1, n] : [null, n];
  });
}

/**
 * As `n` verificações que vêm a seguir a `v` na lista, e volta ao início no fim. A escolha é só pela ordem das datas.
 * Assim, cada página recebe ligações de outras, mesmo as mais antigas.
 */
export function seguintes<T extends { id: string }>(lista: readonly T[], v: T, n = 3): T[] {
  const i = lista.findIndex((o) => o.id === v.id);
  return [...lista.slice(i + 1), ...lista.slice(0, i)].slice(0, n);
}
