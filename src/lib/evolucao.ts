export type TipoGrafico = 'indice' | 'percentagem' | 'numero' | 'taxa';

/** O índice de um ano face a outro: 164% a mais escreve-se «+164%». */
export function variacao(valor: number, base: number): string {
  const p = Math.round((valor / base - 1) * 100);
  return p === 0 ? '0%' : `${p > 0 ? '+' : '−'}${Math.abs(p)}%`;
}

const milhares = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const decimal = (n: number) => n.toFixed(1).replace('.', ',');

/** O valor como o leitor o vê ao lado do gráfico. Uma série pode acabar antes das outras. */
export function escrever(tipo: TipoGrafico, valor: number | undefined, base: number): string {
  if (valor === undefined) return 'sem dados';
  if (tipo === 'indice') return variacao(valor, base);
  if (tipo === 'taxa') return decimal(valor);
  return tipo === 'percentagem' ? `${decimal(valor)}%` : milhares(valor);
}

/** O valor de uma marca do eixo. */
export const escreverMarca = (tipo: TipoGrafico, n: number) => (tipo === 'numero' ? milhares(n) : `${n}${tipo === 'percentagem' ? '%' : ''}`);

/** Marcas do eixo, de zero ao primeiro múltiplo redondo acima do máximo. O eixo começa sempre em zero. */
export function marcas(maximo: number): number[] {
  const bruto = maximo / 5;
  const potencia = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 5, 10].map((m) => m * potencia).find((p) => p >= bruto)!;
  return Array.from({ length: Math.ceil(maximo / passo) + 1 }, (_, i) => i * passo);
}

const arredondar = (n: number) => +n.toFixed(2);

/**
 * Desenha as séries num quadro de 100 por 100. Cada série tem um valor por ano, a partir de `inicio`.
 * Num índice, `base` é o ano que vale 100 e onde o gráfico começa. Uma série mais curta acaba antes do fim do quadro.
 */
export function desenhar(tipo: TipoGrafico, series: readonly (readonly number[])[], inicio: number, base: number) {
  const salto = base - inicio;
  const vistas = series.map((s) => s.slice(salto).map((v) => (tipo === 'indice' ? (100 * v) / s[salto] : v)));
  const eixo = marcas(Math.max(...vistas.flat()));
  const topo = eixo.at(-1)!;
  const n = Math.max(...vistas.map((s) => s.length)) - 1;
  const pontos = vistas.map((s) => s.map((v, i) => ({ x: arredondar((100 * i) / n), y: arredondar(100 - (100 * v) / topo) })));
  return {
    marcas: eixo.map((valor) => ({ valor, y: arredondar(100 - (100 * valor) / topo) })),
    pontos,
    linhas: pontos.map((p) => `M${p.map(({ x, y }) => `${x} ${y}`).join('L')}`),
  };
}

/** Anos a escrever por baixo do gráfico: o primeiro, o último e até três entre eles. Com poucos anos, a distância é igual entre todos, para não ficarem colados. */
export function anosDoEixo(primeiro: number, ultimo: number): number[] {
  const total = ultimo - primeiro;
  const partes = total >= 8 ? 4 : ([4, 3, 2].find((p) => total % p === 0) ?? 2);
  return Array.from({ length: partes + 1 }, (_, i) => primeiro + Math.round((total * i) / partes));
}
