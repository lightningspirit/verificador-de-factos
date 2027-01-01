export const CLASSIFICACOES = ['confirmada', 'desatualizada', 'enganadora', 'incorreta', 'nao-verificavel'] as const;
export type Classificacao = (typeof CLASSIFICACOES)[number];

export const ROTULOS: Record<Classificacao, [singular: string, plural: string]> = {
  confirmada: ['Confirmada', 'confirmadas'],
  desatualizada: ['Desatualizada', 'desatualizadas'],
  enganadora: ['Enganadora', 'enganadoras'],
  incorreta: ['Incorreta', 'incorretas'],
  'nao-verificavel': ['Não verificável', 'não verificáveis'],
};

/** Erros primeiro, do mais grave para o menos grave. */
export const ERROS_PRIMEIRO: readonly Classificacao[] = ['incorreta', 'enganadora', 'desatualizada', 'confirmada', 'nao-verificavel'];

/** Posição da afirmação que o diagrama do método abre: a primeira com a classificação mais grave que houver. */
export function afirmacaoInicial(afirmacoes: readonly { classificacao: Classificacao }[]) {
  const pior = ERROS_PRIMEIRO.find((c) => afirmacoes.some((a) => a.classificacao === c));
  return afirmacoes.findIndex((a) => a.classificacao === pior);
}

// Em terços, para que a soma seja exata.
const TERCOS: Record<Exclude<Classificacao, 'nao-verificavel'>, number> = {
  confirmada: 3,
  desatualizada: 2,
  enganadora: 1,
  incorreta: 0,
};

/** Pontos de uma afirmação. Uma não verificável não conta. */
export const pontosDe = (c: Classificacao) => (c === 'nao-verificavel' ? 0 : TERCOS[c] / 3);

export const INDICE_MAXIMO = 9;
export const LIMITE_CENTRAL_INCORRETA = 4;
export const LIMITE_CENTRAL_ENGANADORA = 6;
/** Com menos afirmações verificáveis, uma só classificação muda o índice em vários pontos. */
export const MINIMO_VERIFICAVEIS = 5;

/** Porque é que a página não mostra índice. */
export type SemIndice = 'metade' | 'poucas' | 'autores';
export const MOTIVOS: Record<SemIndice, string> = {
  metade: 'Menos de metade das afirmações pôde ser verificada.',
  poucas: `Há menos de ${MINIMO_VERIFICAVEIS} afirmações verificáveis.`,
  autores: 'As afirmações não são todas da mesma pessoa.',
};

export interface Avaliavel {
  classificacao: Classificacao;
  central?: boolean;
  /** Quem disse a afirmação, nas verificações de declarações. */
  autor?: string;
}

export interface Resultado {
  /** null quando a página não mostra índice: ver `semIndice`. */
  indice: number | null;
  semIndice: SemIndice | null;
  exato: number | null;
  /** Ao meio ponto, antes de aplicar o limite. */
  arredondado: number | null;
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
  const semIndice: SemIndice | null =
    verificaveis === 0 || verificaveis * 2 < total
      ? 'metade'
      : verificaveis < MINIMO_VERIFICAVEIS
        ? 'poucas'
        : new Set(afirmacoes.map((a) => a.autor ?? '')).size > 1
          ? 'autores'
          : null;
  if (semIndice) {
    return { ...base, indice: null, semIndice, exato: null, arredondado: null, limitado: false, limite: null };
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
  return { ...base, indice, semIndice: null, exato, arredondado, limitado: indice < arredondado, limite };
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

/** Pontos em terços, sem arredondar: «5 + 2/3», «1/3», «4». */
export function fracao(pontos: number) {
  const tercos = Math.round(pontos * 3);
  const inteiro = Math.floor(tercos / 3);
  const resto = tercos % 3;
  if (resto === 0) return `${inteiro}`;
  return inteiro === 0 ? `${resto}/3` : `${inteiro} + ${resto}/3`;
}

export interface LinhaCalculo {
  classificacao: Classificacao;
  /** Número de cada afirmação na página, a partir de 1. */
  numeros: number[];
  /** Pontos por afirmação e pontos da linha. null quando não conta. */
  parcela: { valor: number; pontos: number } | null;
}

/** Uma linha por classificação presente. */
export function linhasCalculo(afirmacoes: readonly Avaliavel[]): LinhaCalculo[] {
  return CLASSIFICACOES.map((classificacao) => {
    const numeros = afirmacoes.flatMap((a, i) => (a.classificacao === classificacao ? [i + 1] : []));
    if (classificacao === 'nao-verificavel') return { classificacao, numeros, parcela: null };
    const tercos = TERCOS[classificacao];
    return { classificacao, numeros, parcela: { valor: tercos / 3, pontos: (tercos * numeros.length) / 3 } };
  }).filter((l) => l.numeros.length > 0);
}
