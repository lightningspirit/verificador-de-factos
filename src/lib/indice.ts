export const CLASSIFICACOES = ['confirmada', 'desatualizada', 'enganadora', 'incorreta', 'nao-verificavel'] as const;
export type Classificacao = (typeof CLASSIFICACOES)[number];

export const ROTULOS: Record<Classificacao, [singular: string, plural: string]> = {
  confirmada: ['Confirmada', 'confirmadas'],
  desatualizada: ['Desatualizada', 'desatualizadas'],
  enganadora: ['Enganadora', 'enganadoras'],
  incorreta: ['Incorreta', 'incorretas'],
  'nao-verificavel': ['Não verificável', 'não verificáveis'],
};

// Em terços, para que a soma seja exata.
const TERCOS: Record<Exclude<Classificacao, 'nao-verificavel'>, number> = {
  confirmada: 3,
  desatualizada: 2,
  enganadora: 1,
  incorreta: 0,
};

export const INDICE_MAXIMO = 9;
export const LIMITE_CENTRAL_INCORRETA = 4;
export const LIMITE_CENTRAL_ENGANADORA = 6;

export interface Avaliavel {
  classificacao: Classificacao;
  central?: boolean;
}

export interface Resultado {
  /** null quando menos de metade das afirmações é verificável. */
  indice: number | null;
  exato: number | null;
  pontos: number;
  verificaveis: number;
  total: number;
  limitado: boolean;
  /** Classificação central que impõe o limite, se houver. */
  limite: { classificacao: Classificacao; maximo: number } | null;
  contagem: Record<Classificacao, number>;
}

export function calcularIndice(afirmacoes: readonly Avaliavel[]): Resultado {
  const contagem = Object.fromEntries(CLASSIFICACOES.map((c) => [c, 0])) as Record<Classificacao, number>;
  let tercos = 0;
  for (const { classificacao } of afirmacoes) {
    contagem[classificacao]++;
    if (classificacao !== 'nao-verificavel') tercos += TERCOS[classificacao];
  }
  const total = afirmacoes.length;
  const verificaveis = total - contagem['nao-verificavel'];
  const base = { pontos: tercos / 3, verificaveis, total, contagem };
  if (verificaveis === 0 || verificaveis * 2 < total) {
    return { ...base, indice: null, exato: null, limitado: false, limite: null };
  }
  const exato = (tercos * INDICE_MAXIMO) / (3 * verificaveis);
  // Ao meio ponto mais próximo. A meio de dois valores, para cima.
  const arredondado = Math.round(exato * 2) / 2;
  const central = (c: Classificacao) => afirmacoes.some((a) => a.central && a.classificacao === c);
  const limite: Resultado['limite'] = central('incorreta')
    ? { classificacao: 'incorreta', maximo: LIMITE_CENTRAL_INCORRETA }
    : central('enganadora')
      ? { classificacao: 'enganadora', maximo: LIMITE_CENTRAL_ENGANADORA }
      : null;
  const indice = limite ? Math.min(arredondado, limite.maximo) : arredondado;
  return { ...base, indice, exato, limitado: indice < arredondado, limite };
}

/** Um segmento por ponto da escala. O meio ponto enche metade de um segmento. */
export const segmentos = (indice: number) =>
  Array.from({ length: INDICE_MAXIMO }, (_, i) => (indice >= i + 1 ? 'cheio' : indice > i ? 'meio' : 'vazio'));

/** Uma entrada por classificação presente, por ordem, como «2 confirmadas». */
export function itensContagem(contagem: Record<Classificacao, number>) {
  return CLASSIFICACOES.filter((c) => contagem[c] > 0).map((classificacao) => {
    const n = contagem[classificacao];
    const [singular, plural] = ROTULOS[classificacao];
    return { classificacao, texto: `${n} ${n === 1 ? singular.toLowerCase() : plural}` };
  });
}

export const numero = (n: number, casas = 2) =>
  n.toLocaleString('pt-PT', { maximumFractionDigits: casas });
