export type TipoGrafico = 'indice' | 'percentagem' | 'numero' | 'decimal';
/** Um valor por ano. `null` é um ano sem dados. */
export type Serie = readonly (number | null)[];

/** O índice de um ano face a outro: 164% a mais escreve-se «+164%». */
export function variacao(valor: number, base: number): string {
  const p = Math.round((valor / base - 1) * 100);
  return p === 0 ? '0%' : `${p > 0 ? '+' : '−'}${Math.abs(p)}%`;
}

const milhares = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const decimal = (n: number) => n.toFixed(1).replace('.', ',');

/** O valor como o leitor o vê ao lado do gráfico. */
export function escrever(tipo: TipoGrafico, valor: number, base: number): string {
  if (tipo === 'indice') return variacao(valor, base);
  if (tipo === 'decimal') return decimal(valor);
  return tipo === 'percentagem' ? `${decimal(valor)}%` : milhares(valor);
}

/** A casa do último ano com dados, até `i` e sem passar para trás de `desde`. É -1 se não houver. */
export function ultimoComDados(serie: Serie, i: number, desde = 0): number {
  while (i >= desde && serie[i] == null) i--;
  return i >= desde ? i : -1;
}

/** O valor de um ano. Se esse ano não tem dados, o último que os tem, com o ano escrito. `nome` diz o que se conta, como «mortes». */
export function lerAno(tipo: TipoGrafico, serie: Serie, ano: number, inicio: number, base: number, nome = ''): string {
  const i = ultimoComDados(serie, ano - inicio, base - inicio);
  if (i < 0) return 'Sem dados';
  const valor = escrever(tipo, serie[i]!, serie[base - inicio] ?? 1) + (nome && ` ${nome}`);
  return i === ano - inicio ? valor : `${valor} (${inicio + i})`;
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
 * Desenha as séries num quadro de 100 por 100. Cada série tem uma casa por ano, a partir de `inicio`.
 * O gráfico começa em `base`. Num índice, esse ano vale 100. A linha une os anos com dados.
 */
export function desenhar(tipo: TipoGrafico, series: readonly Serie[], inicio: number, base: number) {
  const salto = base - inicio;
  const vistas = series.map((s) => s.slice(salto).map((v) => (v !== null && tipo === 'indice' ? (100 * v) / s[salto]! : v)));
  const eixo = marcas(Math.max(...vistas.flat().map((v) => v ?? 0)));
  const topo = eixo.at(-1)!;
  const n = vistas[0].length - 1;
  const pontos = vistas.map((s) => s.map((v, i) => (v === null ? null : { x: arredondar((100 * i) / n), y: arredondar(100 - (100 * v) / topo) })));
  return {
    marcas: eixo.map((valor) => ({ valor, y: arredondar(100 - (100 * valor) / topo) })),
    pontos,
    linhas: pontos.map((p) => `M${p.filter((q) => q !== null).map(({ x, y }) => `${x} ${y}`).join('L')}`),
    /** Os anos soltos, que ficam com um ponto: a linha entre eles não tem dados. */
    soltos: pontos.map((p) => p.filter((q, i) => q !== null && i < n && p[i + 1] === null && p.slice(i + 1).some((r) => r !== null)).map((q) => q!)),
  };
}

/** Anos a escrever por baixo do gráfico: o primeiro, o último e até três entre eles. Com poucos anos, a distância é igual entre todos, para não ficarem colados. */
export function anosDoEixo(primeiro: number, ultimo: number): number[] {
  const total = ultimo - primeiro;
  const partes = total >= 8 ? 4 : ([4, 3, 2].find((p) => total % p === 0) ?? 2);
  return Array.from({ length: partes + 1 }, (_, i) => primeiro + Math.round((total * i) / partes));
}
